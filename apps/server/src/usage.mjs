import { get } from './db.mjs';
export const allowance = () => Number(process.env.OCULAR_MONTHLY_TOKENS ?? 10_000_000_000); // 0 = unlimited; months are UTC
export const monthStats = () => get(`SELECT count(*) requests, coalesce(sum(input),0) input, coalesce(sum(output),0) output,
  coalesce(sum(type='anthropic'),0) claude, coalesce(sum(type='openai'),0) openai,
  coalesce(sum(type NOT IN ('openai','anthropic')),0) other FROM logs WHERE at LIKE ?`, new Date().toISOString().slice(0, 7) + '%');
