import http from 'node:http';
import fs from 'node:fs';
import { admin } from './admin.mjs';
import { proxy } from './gateway.mjs';
import { fail, send } from './http.mjs';

const ROUTES = ['/v1/chat/completions', '/v1/responses', '/v1/embeddings', '/v1/messages', '/v1/messages/count_tokens'];
export const server = http.createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  try {
    if (path === '/health') return send(res, 200, { ok: true });
    if (path === '/') return res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(fs.readFileSync(new URL('../../web/index.html', import.meta.url)));
    if (path.startsWith('/admin/')) return await admin(req, res, path);
    if ((req.method === 'POST' && ROUTES.includes(path)) || path === '/v1/models') return await proxy(req, res, path);
    throw fail(404, 'Not found');
  } catch (e) {
    if (res.headersSent) return res.destroy();
    send(res, e.status || 502, { error: { message: e.status ? e.message : 'Upstream or server error', type: 'ocular_error' } });
  }
});
if (process.env.NODE_ENV !== 'test') server.listen(process.env.PORT || 3000, process.env.HOST || '127.0.0.1');
