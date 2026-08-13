import { Redis } from "@upstash/redis";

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

export async function GET(request: Request): Promise<Response> {
  const key = new URL(request.url).searchParams.get("key") ?? "";

  const err = validateKey(key);
  if (err) {
    return Response.json({ ok: false, err }, { status: 400 });
  }
  if (!redis) {
    return Response.json({ ok: false, err: "Upstash Redis is not configured." }, { status: 500 });
  }

  try {
    const data = (await redis.get<string>(`${KEY_PREFIX}${key}`)) ?? "";
    return Response.json({ ok: true, data });
  } catch {
    return Response.json(
      { ok: false, err: "Failed to connect to Upstash Redis." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const key = new URL(request.url).searchParams.get("key") ?? "";

  const err = validateKey(key);
  if (err) {
    return Response.json({ ok: false, err }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, err: "'data' is not a string." }, { status: 400 });
  }

  const data = (body as { data?: unknown }).data;
  if (typeof data !== "string") {
    return Response.json({ ok: false, err: "'data' is not a string." }, { status: 400 });
  }
  if (data.length > MAX_DATA_LENGTH) {
    return Response.json({ ok: false, err: "'data' is too long." }, { status: 400 });
  }
  if (!redis) {
    return Response.json({ ok: false, err: "Upstash Redis is not configured." }, { status: 500 });
  }

  try {
    await redis.set(`${KEY_PREFIX}${key}`, data, { ex: TTL_SECONDS });
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { ok: false, err: "Failed to connect to Upstash Redis." },
      { status: 500 },
    );
  }
}
