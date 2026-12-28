import { open } from './crypto.mjs';
import { fail } from './http.mjs';
export async function mcpCall(server, method, params) {
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (server.secret) headers.authorization = `Bearer ${open(server.secret)}`;
  const rpc = async msg => {
    const r = await fetch(server.url, { method: 'POST', headers, body: JSON.stringify({ jsonrpc: '2.0', ...msg }), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw fail(502, `MCP server returned ${r.status}`);
    if (r.headers.get('mcp-session-id')) headers['mcp-session-id'] = r.headers.get('mcp-session-id');
    if (msg.id === undefined) return r.body?.cancel();
    let out;
    if (r.headers.get('content-type')?.includes('event-stream')) {
      let buf = '';
      for await (const c of r.body.pipeThrough(new TextDecoderStream())) {
        buf += c;
        out = buf.split('\n').slice(0, -1).filter(l => l.startsWith('data:'))
          .map(l => { try { return JSON.parse(l.slice(5)); } catch { return {}; } }).find(m => m.id === msg.id);
        if (out) break;
      }
    } else out = await r.json();
    if (!out || out.error) throw fail(502, out?.error?.message || 'No MCP response');
    return out.result;
  };
  await rpc({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'ocular', version: '0.1' } } });
  headers['mcp-protocol-version'] = '2025-06-18';
  await rpc({ method: 'notifications/initialized' });
  return rpc({ id: 2, method, params });
}
