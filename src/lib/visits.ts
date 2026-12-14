/** A tiny Redis (Upstash REST) helper and the visit record, used by the visitor log. */
export interface Visit {
  t: number; // when (ms)
  vid: string; // random id kept on the visitor's own device
  path: string;
  ref: string; // where they came from
  city: string;
  region: string;
  country: string;
  device: string;
  os: string;
  browser: string;
  lang: string;
  tz: string;
  screen: string;
}

const URL_ = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const TOKEN = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";
export const redisReady = () => !!URL_() && !!TOKEN();

export async function redis(cmd: (string | number)[]): Promise<unknown> {
  const r = await fetch(URL_(), {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN()}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
    cache: "no-store",
  });
  const j = (await r.json()) as { result?: unknown; error?: string };
  if (j.error) throw new Error(j.error);
  return j.result;
}

export function parseUA(ua: string) {
  const device = /iPad|Tablet/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Phone" : /SmartTV|Android.*TV|AFT|Tizen|WebOS/i.test(ua) ? "TV" : "Computer";
  const os = /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS" : /Windows/i.test(ua) ? "Windows" : /Mac OS X/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Other";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\/|CriOS/.test(ua) ? (/; wv\)/.test(ua) ? "Android app" : "Chrome") : /Safari\//.test(ua) ? "Safari" : "Other";
  return { device, os, browser };
}
