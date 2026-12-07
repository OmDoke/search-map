import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

let admin: SupabaseClient | null | undefined;

export function db() {
  if (admin === undefined) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    admin = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  }
  return admin;
}

export async function userFrom(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const sb = db();
  if (!token || !sb) return null;
  const { data } = await sb.auth.getUser(token);
  return data.user ?? null;
}

const upstash =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(30, "1 m"), prefix: "sm" })
    : null;

const memory = new Map<string, number[]>();

export async function limited(req: Request, bucket: string) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const key = `${bucket}:${ip}`;
  if (upstash) return !(await upstash.limit(key)).success;
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < 60_000);
  hits.push(now);
  memory.set(key, hits);
  return hits.length > 30;
}

export const json = (body: unknown, status = 200) => Response.json(body, { status });
