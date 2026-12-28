import { DatabaseSync } from 'node:sqlite';
export const db = new DatabaseSync(process.env.OCULAR_DB || 'ocular.db');
db.exec(`CREATE TABLE IF NOT EXISTS providers(name TEXT PRIMARY KEY, type TEXT, base TEXT, secret TEXT, hint TEXT);
CREATE TABLE IF NOT EXISTS keys(id INTEGER PRIMARY KEY, name TEXT, hash TEXT UNIQUE, created TEXT, revoked INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS logs(id TEXT, at TEXT, key_id INTEGER, provider TEXT, type TEXT, model TEXT, status INTEGER, ms INTEGER, input INTEGER, output INTEGER);
CREATE TABLE IF NOT EXISTS mcp(name TEXT PRIMARY KEY, url TEXT, secret TEXT);`);
export const all = (q, ...a) => db.prepare(q).all(...a);
export const get = (q, ...a) => db.prepare(q).get(...a);
export const run = (q, ...a) => db.prepare(q).run(...a);
