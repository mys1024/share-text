/** Client for the /api/text endpoint backed by Upstash Redis. */

export const MAX_KEY_LENGTH = 128;
export const MAX_DATA_LENGTH = 10_000;

export interface TextOk<T> {
  ok: true;
  data: T;
}

export interface TextErr {
  ok: false;
  err: string;
}

export type TextResult<T> = TextOk<T> | TextErr;

function validateKey(key: string): string | null {
  if (!key) {
    return "'key' is required.";
  }
  if (key.length > MAX_KEY_LENGTH) {
    return "'key' is too long.";
  }
  return null;
}

/** Returns the text for a key, or an empty string if it does not exist. */
export async function getText(key: string): Promise<TextResult<string>> {
  const err = validateKey(key);
  if (err) {
    return { ok: false, err };
  }

  try {
    const response = await fetch(`/api/text?key=${encodeURIComponent(key)}`);
    const body = (await response.json()) as TextOk<string> | TextErr;
    if (!response.ok || !body.ok) {
      return { ok: false, err: body.ok ? "Request failed." : body.err };
    }
    return { ok: true, data: body.data };
  } catch {
    return { ok: false, err: "Network error." };
  }
}

/** Stores the text for a key; the entry expires in 24 hours. */
export async function setText(key: string, data: string): Promise<TextResult<null>> {
  const err = validateKey(key);
  if (err) {
    return { ok: false, err };
  }
  if (typeof data !== "string") {
    return { ok: false, err: "'data' is not a string." };
  }
  if (data.length > MAX_DATA_LENGTH) {
    return { ok: false, err: "'data' is too long." };
  }

  try {
    const response = await fetch(`/api/text?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    });
    const body = (await response.json()) as { ok: true } | TextErr;
    if (!response.ok || !body.ok) {
      return { ok: false, err: body.ok ? "Request failed." : body.err };
    }
    return { ok: true, data: null };
  } catch {
    return { ok: false, err: "Network error." };
  }
}
