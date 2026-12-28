export const fail = (status, message) => Object.assign(new Error(message), { status });
export const send = (res, status, data) => res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data));
export async function body(req) {
  let s = '';
  for await (const c of req) { s += c; if (s.length > 20e6) throw fail(413, 'Body too large'); }
  try { return JSON.parse(s || '{}'); } catch { throw fail(400, 'Invalid JSON'); }
}
