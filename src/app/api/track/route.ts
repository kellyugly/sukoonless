import { parseUA, redis, redisReady, type Visit } from "@/lib/visits";

export const dynamic = "force-dynamic";

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
const dec = (v: string | null) => {
  try {
    return decodeURIComponent(v ?? "");
  } catch {
    return v ?? "";
  }
};

/** Records one page view. The visitor's IP address is read for the city only and is never stored. */
export async function POST(req: Request) {
  if (!redisReady()) return new Response(null, { status: 204 });
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const vid = clip(b.vid, 40);
    if (!vid) return new Response(null, { status: 204 });
    const ua = req.headers.get("user-agent") ?? "";
    if (/bot|crawl|spider|preview|vercel-screenshot/i.test(ua)) return new Response(null, { status: 204 });
    const ua2 = parseUA(ua);
    const evRaw = clip(b.ev, 8);
    const v: Visit = {
      ev: evRaw === "time" || evRaw === "play" ? evRaw : "view",
      dur: Math.min(Math.max(Number(b.dur) || 0, 0), 14400) || undefined,
      song: clip(b.song, 160) || undefined,
      utm: clip(b.utm, 100) || undefined,
      t: Date.now(),
      vid,
      path: clip(b.path, 200),
      ref: clip(b.ref, 200),
      city: dec(req.headers.get("x-vercel-ip-city")),
      region: req.headers.get("x-vercel-ip-country-region") ?? "",
      country: req.headers.get("x-vercel-ip-country") ?? "",
      device: ua2.device,
      os: ua2.os,
      browser: ua2.browser,
      osv: clip(b.osv, 20) || ua2.osv,
      bv: clip(b.bv, 30) || ua2.bv,
      model: clip(b.model, 60) || ua2.uaModel,
      arch: clip(b.arch, 20),
      dpr: Number(b.dpr) || undefined,
      vp: clip(b.vp, 20),
      mode: clip(b.mode, 30),
      net: clip(b.net, 40),
      cpu: Number(b.cpu) || undefined,
      ram: Number(b.ram) || undefined,
      touch: Number(b.touch) || 0,
      visitNo: Number(b.visitNo) || 1,
      first: Number(b.first) || undefined,
      ret: b.ret === true,
      lang: clip(b.lang, 20),
      tz: clip(b.tz, 40),
      screen: clip(b.screen, 20),
    };
    await redis(["LPUSH", "visits", JSON.stringify(v)]);
    await redis(["LTRIM", "visits", 0, 19999]);
  } catch {
    /* tracking must never break the site */
  }
  return new Response(null, { status: 204 });
}
