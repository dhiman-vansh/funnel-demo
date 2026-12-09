import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
// Local-dev fallback only. Memory is NOT shared or persistent on Vercel.
const mem = (globalThis.__leads ??= new Map());

export const usingRedis = !!redis;

export async function getLead(id) {
  return redis ? await redis.get(`lead:${id}`) : mem.get(id) || null;
}

export async function saveLead(lead) {
  if (redis) {
    await redis.set(`lead:${lead.id}`, lead);
    await redis.zadd("leads", { score: lead.createdAt, member: lead.id });
  } else mem.set(lead.id, lead);
}

export async function listLeads(n = 500) {
  if (!redis) return [...mem.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, n);
  const ids = await redis.zrange("leads", 0, n - 1, { rev: true });
  if (!ids.length) return [];
  const rows = await redis.mget(...ids.map((i) => `lead:${i}`));
  return rows.filter(Boolean);
}
