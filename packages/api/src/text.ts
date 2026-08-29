import { Redis } from "@upstash/redis";
import type { Context } from "hono";

const MAX_KEY_LENGTH = 128;
const MAX_DATA_LENGTH = 10_000;
// will expire in 24 hours
const TTL_SECONDS = 24 * 60 * 60;
const KEY_PREFIX = "text:";

/** Upstash Redis client; null when the required environment variables are missing. */
const redis = (() => {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  return url && token ? new Redis({ url, token }) : null;
})();

function validateKey(key: string): string | null {
  if (!key) {
    return "'key' is required.";
  }
  if (key.length > MAX_KEY_LENGTH) {
    return "'key' is too long.";
  }
  return null;
}

export async function getText(context: Context): Promise<Response> {
  const key = context.req.query("key") ?? "";

  const err = validateKey(key);
  if (err) {
    return context.json({ ok: false, err }, 400);
  }
  if (!redis) {
    return context.json({ ok: false, err: "Upstash Redis is not configured." }, 500);
  }

  try {
    const data = (await redis.get<string>(`${KEY_PREFIX}${key}`)) ?? "";
    return context.json({ ok: true, data });
  } catch {
    return context.json({ ok: false, err: "Failed to connect to Upstash Redis." }, 500);
  }
}

export async function setText(context: Context): Promise<Response> {
  const key = context.req.query("key") ?? "";

  const err = validateKey(key);
  if (err) {
    return context.json({ ok: false, err }, 400);
  }

  let body: unknown;
  try {
    body = await context.req.json();
  } catch {
    return context.json({ ok: false, err: "'data' is not a string." }, 400);
  }

  const data = (body as { data?: unknown }).data;
  if (typeof data !== "string") {
    return context.json({ ok: false, err: "'data' is not a string." }, 400);
  }
  if (data.length > MAX_DATA_LENGTH) {
    return context.json({ ok: false, err: "'data' is too long." }, 400);
  }
  if (!redis) {
    return context.json({ ok: false, err: "Upstash Redis is not configured." }, 500);
  }

  try {
    await redis.set(`${KEY_PREFIX}${key}`, data, { ex: TTL_SECONDS });
    return context.json({ ok: true });
  } catch {
    return context.json({ ok: false, err: "Failed to connect to Upstash Redis." }, 500);
  }
}
