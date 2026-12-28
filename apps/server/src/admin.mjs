import crypto from 'node:crypto';
import { adapters } from '../../../packages/provider-adapters/index.mjs';
import { ADMIN } from './config.mjs';
import { all, get, run } from './db.mjs';
import { seal, sha } from './crypto.mjs';
import { fail, send, body } from './http.mjs';
import { allowance, monthStats } from './usage.mjs';
import { mcpCall } from './mcp.mjs';

export async function admin(req, res, path) {
  const given = (req.headers.authorization || '').replace('Bearer ', '');
  if (!crypto.timingSafeEqual(Buffer.from(sha(given)), Buffer.from(sha(ADMIN)))) {
    await new Promise(r => setTimeout(r, 500)); // slows password guessing
    throw fail(401, 'Wrong admin password');
  }
  const [, , what, id, action] = path.split('/');
  const b = ['POST', 'PUT'].includes(req.method) ? await body(req) : {};
  const del = req.method === 'DELETE';
  if (what === 'overview') return send(res, 200, {
    allowance: allowance(), month: monthStats(),
    providers: all('SELECT name,type,base,hint FROM providers'),
    keys: all('SELECT id,name,created,revoked FROM keys'),
    mcp: all('SELECT name,url FROM mcp'),
    logs: all('SELECT * FROM logs ORDER BY rowid DESC LIMIT 20')
  });
  if (what === 'providers') {
    if (del) run('DELETE FROM providers WHERE name=?', id);
    else {
      const base = (b.base || adapters[b.type]?.base || '').replace(/\/$/, '');
      if (!/^[a-z0-9-]+$/.test(b.name) || !Object.hasOwn(adapters, b.type) || !/^https?:\/\//.test(base) || !b.apiKey)
        throw fail(400, 'Need name (a-z, 0-9, -), type, API key, and a base URL for custom');
      run('INSERT OR REPLACE INTO providers VALUES(?,?,?,?,?)', b.name, b.type, base, seal(b.apiKey), '…' + b.apiKey.slice(-4));
    }
  } else if (what === 'keys') {
    if (del) run('UPDATE keys SET revoked=1 WHERE id=?', id);
    else {
      const key = 'ocular_sk_' + crypto.randomBytes(32).toString('base64url');
      run('INSERT INTO keys(name,hash,created) VALUES(?,?,?)', String(b.name || 'key'), sha(key), new Date().toISOString());
      return send(res, 201, { key });
    }
  } else if (what === 'mcp') {
    if (del) run('DELETE FROM mcp WHERE name=?', id);
    else if (action) {
      const s = get('SELECT * FROM mcp WHERE name=?', id);
      if (!s) throw fail(404, 'Unknown MCP server');
      return send(res, 200, await mcpCall(s, action === 'tools' ? 'tools/list' : 'tools/call', action === 'tools' ? {} : b));
    } else {
      if (!/^[a-z0-9-]+$/.test(b.name) || !/^https?:\/\//.test(b.url)) throw fail(400, 'Need name and http(s) URL');
      run('INSERT OR REPLACE INTO mcp VALUES(?,?,?)', b.name, b.url, b.token ? seal(b.token) : null);
    }
  } else throw fail(404, 'Not found');
  send(res, 200, { ok: true });
}
