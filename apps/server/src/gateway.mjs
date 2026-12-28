import crypto from 'node:crypto';
import { adapters } from '../../../packages/provider-adapters/index.mjs';
import { all, get, run } from './db.mjs';
import { open, sha } from './crypto.mjs';
import { fail, send, body } from './http.mjs';
import { allowance, monthStats } from './usage.mjs';

const rate = new Map();
function clientKey(req) {
  const token = req.headers['x-api-key'] || (req.headers.authorization || '').replace('Bearer ', '');
  const k = get('SELECT id FROM keys WHERE hash=? AND revoked=0', sha(token));
  if (!k) throw fail(401, 'Invalid or revoked OCULAR key');
  const minute = Math.floor(Date.now() / 60000), r = rate.get(k.id);
  const n = r?.minute === minute ? r.n + 1 : 1;
  if (n > Number(process.env.OCULAR_RPM || 120)) throw fail(429, 'Rate limit exceeded');
  rate.set(k.id, { minute, n });
  return k.id;
}

async function listModels(res) {
  const data = [], errors = [];
  await Promise.all(all('SELECT * FROM providers').map(async p => {
    try {
      const r = await fetch(p.base + '/models', { headers: adapters[p.type].headers(open(p.secret)), signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      for (const m of j.data || j) data.push({ id: `${p.name}/${m.id}`, object: 'model', owned_by: p.type });
    } catch (e) { errors.push({ provider: p.name, error: e.message }); }
  }));
  send(res, 200, { object: 'list', data, errors });
}

export async function proxy(req, res, path) {
  const keyId = clientKey(req);
  if (path === '/v1/models') return listModels(res);
  const b = await body(req);
  const cut = String(b.model).indexOf('/');
  const p = get('SELECT * FROM providers WHERE name=?', String(b.model).slice(0, cut));
  if (cut < 1 || !p) throw fail(400, 'Model must be "account-name/model-id" (see /v1/models)');
  const messages = path.startsWith('/v1/messages');
  if (messages && !adapters[p.type].messages)
    throw fail(400, '/v1/messages needs an anthropic, openrouter or Anthropic-compatible custom account');
  const used = monthStats();
  if (allowance() && used.input + used.output >= allowance()) throw fail(429, 'Monthly OCULAR token allowance reached');

  const out = { ...b, model: b.model.slice(cut + 1) };
  if (path === '/v1/chat/completions' && b.stream) out.stream_options = { ...b.stream_options, include_usage: true };
  const headers = { 'content-type': 'application/json', ...adapters[p.type].headers(open(p.secret)) };
  for (const h of ['anthropic-version', 'anthropic-beta']) if (req.headers[h]) headers[h] = req.headers[h];

  const id = crypto.randomUUID(), start = Date.now(), abort = new AbortController();
  res.on('close', () => abort.abort());
  const usage = {};
  const scan = text => {
    for (const [, k, v] of text.matchAll(/"(input_tokens|prompt_tokens|output_tokens|completion_tokens|cache_creation_input_tokens|cache_read_input_tokens)"\s*:\s*(\d+)/g))
      usage[k] = Math.max(usage[k] || 0, Number(v));
  };
  let status = 502;
  try {
    const r = await fetch(p.base + path.slice(3), { method: 'POST', headers, body: JSON.stringify(out),
      signal: AbortSignal.any([abort.signal, AbortSignal.timeout(600000)]) });
    status = r.status;
    res.writeHead(status, { 'content-type': r.headers.get('content-type') || 'application/json', 'x-request-id': id, 'x-ocular-provider': p.name });
    const decoder = new TextDecoder();
    let tail = '';
    for await (const chunk of r.body) {
      res.write(chunk);
      tail += decoder.decode(chunk, { stream: true });
      const end = tail.lastIndexOf('\n');
      if (end >= 0) { scan(tail.slice(0, end)); tail = tail.slice(end + 1); }
    }
    scan(tail);
    res.end();
  } finally {
    if (!path.endsWith('count_tokens')) run('INSERT INTO logs VALUES(?,?,?,?,?,?,?,?,?,?)', id, new Date().toISOString(), keyId, p.name, p.type, out.model,
      status, Date.now() - start,
      (usage.input_tokens ?? usage.prompt_tokens ?? 0) + (usage.cache_creation_input_tokens || 0) + (usage.cache_read_input_tokens || 0),
      usage.output_tokens ?? usage.completion_tokens ?? 0);
  }
}
