/** A tiny Redis (Upstash REST) helper and the visit record, used by the visitor log. */
export interface Visit {
  ev?: "view" | "time" | "play"; // what happened; older records have none and mean "view"
  dur?: number; // seconds spent on the page (ev "time")
  song?: string; // song that started (ev "play")
  utm?: string; // utm_source / utm_campaign tag on the link they used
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
  // richer device details (all optional: older records and some browsers lack them)
  model?: string; // e.g. "SM-S918B" on Android, or a best guess like "iPhone 13/14" on iPhone
  osv?: string; // OS version
  bv?: string; // browser version
  arch?: string;
  dpr?: number;
  vp?: string; // window size
  mode?: string; // "browser", "home-screen app" or "Android app"
  net?: string; // connection type and speed
  cpu?: number;
  ram?: number;
  touch?: number;
  visitNo?: number; // this visitor's nth visit (1 = new)
  first?: number; // when this device was first seen
  ret?: boolean; // came back after a different day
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
  const ver = (re: RegExp) => ua.match(re)?.[1]?.replace(/_/g, ".") ?? "";
  const osv = ver(/Android ([\d.]+)/) || ver(/OS ([\d_]+) like Mac/) || ver(/Windows NT ([\d.]+)/) || ver(/Mac OS X ([\d_]+)/);
  const bv = ver(/Edg\/([\d.]+)/) || ver(/OPR\/([\d.]+)/) || ver(/SamsungBrowser\/([\d.]+)/) || ver(/Firefox\/([\d.]+)/) || ver(/(?:Chrome|CriOS)\/([\d.]+)/) || ver(/Version\/([\d.]+)/);
  const uaModel = ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|\))/)?.[1] ?? "";
  return { device, os, browser, osv, bv, uaModel };
}
