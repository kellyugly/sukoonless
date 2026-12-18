"use client";

import { useEffect, useMemo, useState } from "react";
import type { Visit } from "@/lib/visits";

const when = (t: number) => new Date(t).toLocaleString();
const DAY = 86400000;
const RANGES = [
  { id: "1h", label: "Last hour", ms: 3600000 },
  { id: "24h", label: "24 hours", ms: DAY },
  { id: "7d", label: "7 days", ms: 7 * DAY },
  { id: "30d", label: "30 days", ms: 30 * DAY },
  { id: "all", label: "Everything", ms: Infinity },
];

const mins = (s: number) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : s >= 60 ? `${Math.round(s / 60)} min` : `${Math.round(s)} s`);
const host = (r: string) => {
  try {
    return r ? new URL(r).hostname.replace(/^www\./, "") : "";
  } catch {
    return r;
  }
};
const source = (v: Visit) => {
  const h = host(v.ref);
  if (v.utm) return `Tagged link: ${v.utm}`;
  if (!h) return "Direct (typed, bookmark, app or WhatsApp)";
  if (h.includes("sukoonless")) return "";
  if (/google\./.test(h)) return "Google";
  if (/(^|\.)(t\.co|twitter|x\.com)/.test(h)) return "X / Twitter";
  if (/instagram|l\.instagram/.test(h)) return "Instagram";
  if (/facebook|fb\.com|l\.facebook/.test(h)) return "Facebook";
  if (/whatsapp/.test(h)) return "WhatsApp";
  if (/youtube|youtu\.be/.test(h)) return "YouTube";
  if (/reddit/.test(h)) return "Reddit";
  return h;
};
const tally = <T,>(items: T[], key: (x: T) => string, top = 8) => {
  const m = new Map<string, number>();
  for (const i of items) {
    const k = key(i);
    if (k) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, top);
};

function Bars({ title, rows, total }: { title: string; rows: [string, number][]; total?: number }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  const sum = total ?? rows.reduce((a, r) => a + r[1], 0);
  return (
    <div className="card p-4">
      <p className="eyebrow">{title}</p>
      <ul className="mt-3 space-y-1.5">
        {rows.length === 0 && <li className="text-sm text-faint">Nothing yet</li>}
        {rows.map(([k, n]) => (
          <li key={k} className="text-sm">
            <div className="flex justify-between gap-3">
              <span className="truncate text-paper">{k}</span>
              <span className="shrink-0 text-muted tabular-nums">
                {n} · {sum ? Math.round((n / sum) * 100) : 0}%
              </span>
            </div>
            <div className="mt-0.5 h-1 rounded bg-line">
              <div className="h-1 rounded bg-amber" style={{ width: `${(n / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Kpi({ label, value, note }: { label: string; value: string | number; note?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs tracking-wide text-faint uppercase">{label}</p>
      <p className="mt-1 font-serif text-3xl text-paper">{value}</p>
      {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
    </div>
  );
}

function Chart({ title, data, labels }: { title: string; data: number[]; labels: string[] }) {
  const max = Math.max(1, ...data);
  return (
    <div className="card p-4">
      <p className="eyebrow">{title}</p>
      <div className="mt-3 flex h-28 items-end gap-[3px]">
        {data.map((n, i) => (
          <div key={i} title={`${labels[i]}: ${n}`} className="flex-1 rounded-t bg-amber/80" style={{ height: `${Math.max(2, (n / max) * 100)}%`, opacity: n ? 1 : 0.2 }} />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-faint">
        <span>{labels[0]}</span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
}

export default function Admin() {
  const [pw, setPw] = useState("");
  const [all, setAll] = useState<Visit[] | null>(null);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [range, setRange] = useState("7d");
  const [q, setQ] = useState("");
  const [me, setMe] = useState(false);
  const [who, setWho] = useState<"all" | "new" | "returning">("all");

  useEffect(() => {
    setMe(localStorage.getItem("sukoonless:notrack") === "1");
  }, []);

  async function load() {
    setErr("");
    const r = await fetch("/api/admin", { method: "POST", body: JSON.stringify({ password: pw }) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error ?? "Something went wrong.");
    setAll(j.visits);
  }

  const now = Date.now();
  const ms = RANGES.find((r) => r.id === range)!.ms;
  const events = useMemo(() => (all ?? []).filter((v) => now - v.t <= ms), [all, ms, now]);
  const views = useMemo(() => events.filter((v) => !v.ev || v.ev === "view"), [events]);
  const plays = useMemo(() => events.filter((v) => v.ev === "play"), [events]);
  const times = useMemo(() => events.filter((v) => v.ev === "time"), [events]);

  const people = useMemo(() => {
    const m = new Map<string, Visit[]>();
    for (const v of events) m.set(v.vid, [...(m.get(v.vid) ?? []), v]);
    return [...m.entries()]
      .map(([vid, list]) => {
        list.sort((a, b) => a.t - b.t);
        const vs = list.filter((x) => !x.ev || x.ev === "view");
        const f = vs[0] ?? list[0];
        // a session ends after 30 quiet minutes
        const sessions: Visit[][] = [];
        for (const v of vs) {
          const last = sessions[sessions.length - 1];
          if (last && v.t - last[last.length - 1].t < 30 * 60000) last.push(v);
          else sessions.push([v]);
        }
        const dur = times.filter((t) => t.vid === vid).reduce((a, t) => a + (t.dur ?? 0), 0);
        return { vid, list, vs, f, sessions, dur, last: list[list.length - 1].t };
      })
      .sort((a, b) => b.last - a.last);
  }, [events, times]);

  const shownPeople = people.filter((p) => {
    if (who === "new" && (p.f.visitNo ?? 1) > 1) return false;
    if (who === "returning" && (p.f.visitNo ?? 1) <= 1) return false;
    if (!q.trim()) return true;
    const hay = [p.f.city, p.f.region, p.f.country, p.f.model, p.f.device, p.f.os, p.f.browser, p.f.lang, p.f.ref, p.f.utm, p.vid, ...p.vs.map((v) => v.path)].join(" ").toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  const sessionsAll = people.flatMap((p) => p.sessions);
  const bounce = sessionsAll.length ? Math.round((sessionsAll.filter((s) => s.length === 1).length / sessionsAll.length) * 100) : 0;
  const avgPages = sessionsAll.length ? (views.length / sessionsAll.length).toFixed(1) : "0";
  const totalDur = times.reduce((a, t) => a + (t.dur ?? 0), 0);
  const avgSession = sessionsAll.length ? totalDur / sessionsAll.length : 0;
  const onlineNow = people.filter((p) => now - p.last < 5 * 60000).length;
  const newCount = people.filter((p) => (p.f.visitNo ?? 1) <= 1).length;
  const days = useMemo(() => {
    const n = range === "1h" ? 12 : range === "24h" ? 24 : range === "7d" ? 7 : 30;
    const step = range === "1h" ? 5 * 60000 : range === "24h" ? 3600000 : DAY;
    const data = Array(n).fill(0);
    const labels: string[] = [];
    for (let i = 0; i < n; i++) {
      const start = now - (n - i) * step;
      labels.push(step === DAY ? new Date(start).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : new Date(start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }
    for (const v of views) {
      const idx = n - 1 - Math.floor((now - v.t) / step);
      if (idx >= 0 && idx < n) data[idx]++;
    }
    return { data, labels };
  }, [views, range, now]);
  const hourData = useMemo(() => {
    const d = Array(24).fill(0);
    for (const v of views) d[new Date(v.t).getHours()]++;
    return d;
  }, [views]);
  const dowData = useMemo(() => {
    const d = Array(7).fill(0);
    for (const v of views) d[new Date(v.t).getDay()]++;
    return d;
  }, [views]);

  const pagesTime = useMemo(() => {
    const m = new Map<string, { s: number; n: number }>();
    for (const t of times) {
      const k = t.path.split("?")[0];
      const c = m.get(k) ?? { s: 0, n: 0 };
      c.s += t.dur ?? 0;
      c.n++;
      m.set(k, c);
    }
    return [...m.entries()].map(([k, c]) => [`${k}  (avg ${mins(c.s / c.n)})`, Math.round(c.s / c.n)] as [string, number]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [times]);

  function csv() {
    const cols: (keyof Visit)[] = ["t", "ev", "vid", "path", "ref", "utm", "city", "region", "country", "device", "model", "os", "osv", "browser", "bv", "mode", "lang", "tz", "screen", "vp", "dpr", "net", "cpu", "ram", "touch", "visitNo", "ret", "dur", "song"];
    const esc = (x: unknown) => `"${String(x ?? "").replace(/"/g, '""')}"`;
    const rows = [cols.join(","), ...events.map((v) => cols.map((c) => esc(c === "t" ? new Date(v.t).toISOString() : v[c])).join(","))];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    a.download = `sukoonless-visits-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  if (!all)
    return (
      <main className="mx-auto max-w-md px-5 py-24">
        <meta name="robots" content="noindex" />
        <h1 className="font-serif text-3xl text-paper">Visitor log</h1>
        <p className="mt-2 text-sm text-muted">Private. Only for the owner.</p>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Password" className="mt-6 w-full rounded-lg border border-line bg-night-2 px-4 py-3 text-paper" />
        <button type="button" onClick={load} className="btn-jazz mt-3">Open</button>
        {err && <p className="mt-3 text-sm text-amber">{err}</p>}
      </main>
    );

  const pageKey = (v: Visit) => v.path.split("?")[0];
  const sessionsFirst = sessionsAll.map((s) => s[0]);

  return (
    <main className="mx-auto max-w-page px-5 py-10">
      <meta name="robots" content="noindex" />
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto font-serif text-3xl text-paper">Visitor analytics</h1>
        {RANGES.map((r) => (
          <button key={r.id} type="button" onClick={() => setRange(r.id)} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${range === r.id ? "border-amber text-amber" : "border-line text-muted hover:text-paper"}`}>
            {r.label}
          </button>
        ))}
        <button type="button" onClick={load} className="cursor-pointer rounded-full border border-line px-3 py-1 text-sm text-muted hover:text-paper">Refresh</button>
        <button
          type="button"
          onClick={() => {
            const off = localStorage.getItem("sukoonless:notrack") === "1";
            if (off) localStorage.removeItem("sukoonless:notrack");
            else localStorage.setItem("sukoonless:notrack", "1");
            setMe(!off);
          }}
          className="cursor-pointer rounded-full border border-line px-3 py-1 text-sm text-muted hover:text-paper"
        >
          {me ? "My visits are not counted (tap to count again)" : "Don't count my visits on this device"}
        </button>
        <button type="button" onClick={csv} className="cursor-pointer rounded-full border border-line px-3 py-1 text-sm text-muted hover:text-paper">Download CSV</button>
      </div>
      <p className="mt-2 text-xs text-faint">A visitor is one browser on one device (the same person on two devices counts twice). Latest 20,000 events are kept. Places are approximate, from the network.</p>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6">
        <Kpi label="Online now" value={onlineNow} note="active in last 5 min" />
        <Kpi label="Visitors" value={people.length} note={`${newCount} new · ${people.length - newCount} returning`} />
        <Kpi label="Page views" value={views.length} />
        <Kpi label="Sessions" value={sessionsAll.length} note={`${avgPages} pages each`} />
        <Kpi label="Avg time / session" value={mins(avgSession)} note={times.length ? "" : "builds up from now"} />
        <Kpi label="Bounce rate" value={`${bounce}%`} note="left after one page" />
        <Kpi label="Songs started" value={plays.length} />
        <Kpi label="Songs per visitor" value={people.length ? (plays.length / people.length).toFixed(1) : "0"} />
        <Kpi label="Phones" value={people.filter((p) => p.f.device === "Phone").length} />
        <Kpi label="Computers" value={people.filter((p) => p.f.device === "Computer").length} />
        <Kpi label="Installed (app or home screen)" value={people.filter((p) => p.f.mode && p.f.mode !== "browser").length} />
        <Kpi label="Countries" value={new Set(people.map((p) => p.f.country).filter(Boolean)).size} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <Chart title={`Page views (${RANGES.find((r) => r.id === range)!.label.toLowerCase()})`} data={days.data} labels={days.labels} />
        <Chart title="Busiest hours of the day (your time)" data={hourData} labels={Array.from({ length: 24 }, (_, i) => `${i}:00`)} />
        <Chart title="Busiest days of the week" data={dowData} labels={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]} />
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Bars title="Top pages" rows={tally(views, pageKey, 10)} />
        <Bars title="Where visits start (entry pages)" rows={tally(sessionsFirst, pageKey, 8)} />
        <Bars title="Where people came from" rows={tally(sessionsFirst, source, 8)} />
        <Bars title="Music, moods and shelves they opened" rows={tally(views.filter((v) => /[?&](shelf|mood|sub)=/.test(v.path)), (v) => v.path.replace(/^\/[a-z-]+\/\?/, ""), 10)} />
        <Bars title="Songs started" rows={tally(plays, (v) => v.song ?? "", 10)} />
        <Bars title="Time spent per page" rows={pagesTime} total={pagesTime.reduce((a, r) => a + r[1], 0)} />
        <Bars title="Countries" rows={tally(people, (p) => p.f.country, 8)} />
        <Bars title="States / regions" rows={tally(people, (p) => [p.f.region, p.f.country].filter(Boolean).join(", "), 8)} />
        <Bars title="Cities" rows={tally(people, (p) => [p.f.city, p.f.country].filter(Boolean).join(", "), 10)} />
        <Bars title="Device type" rows={tally(people, (p) => p.f.device)} />
        <Bars title="Device models" rows={tally(people, (p) => p.f.model || `${p.f.device} (model not shared)`, 10)} />
        <Bars title="Operating system" rows={tally(people, (p) => `${p.f.os} ${p.f.osv ? p.f.osv.split(".")[0] : ""}`.trim())} />
        <Bars title="Browser" rows={tally(people, (p) => `${p.f.browser} ${p.f.bv ? p.f.bv.split(".")[0] : ""}`.trim())} />
        <Bars title="Opened as" rows={tally(people, (p) => p.f.mode ?? "browser")} />
        <Bars title="Language" rows={tally(people, (p) => p.f.lang)} />
        <Bars title="Screen size" rows={tally(people, (p) => p.f.screen)} />
        <Bars title="Connection" rows={tally(people, (p) => p.f.net || "unknown")} />
        <Bars title="Timezone" rows={tally(people, (p) => p.f.tz)} />
        <Bars title="New vs returning" rows={[["New", newCount], ["Returning", people.length - newCount]]} />
        <Bars title="Visits per person" rows={tally(people, (p) => String(Math.min(p.f.visitNo ?? 1, 10)) + ((p.f.visitNo ?? 1) >= 10 ? "+" : ""), 10)} />
      </div>

      <h2 className="mt-10 font-serif text-2xl text-paper">Every visitor ({shownPeople.length})</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search city, device, page, source…" className="min-w-0 flex-1 rounded-lg border border-line bg-night-2 px-3 py-2 text-sm text-paper" />
        {(["all", "new", "returning"] as const).map((w) => (
          <button key={w} type="button" onClick={() => setWho(w)} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${who === w ? "border-amber text-amber" : "border-line text-muted"}`}>
            {w === "all" ? "Everyone" : w === "new" ? "New" : "Returning"}
          </button>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {shownPeople.map((p) => {
          const f = p.f;
          const isOpen = open === p.vid;
          const first = sessionsAll.length ? p.sessions[0]?.[0] : undefined;
          return (
            <li key={p.vid} className="card p-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : p.vid)} className="w-full cursor-pointer text-left">
                <span className="text-paper">{[f.city, f.region, f.country].filter(Boolean).join(", ") || "Unknown place"}</span>
                <span className="ml-2 rounded-full bg-amber-soft px-2 py-0.5 text-[11px] text-amber">{(f.visitNo ?? 1) <= 1 ? "New" : `Returning · visit ${f.visitNo}`}</span>
                {now - p.last < 5 * 60000 && <span className="ml-2 rounded-full bg-dusk-soft px-2 py-0.5 text-[11px] text-dusk">online now</span>}
                <span className="block text-sm text-muted">
                  {f.model || f.device} · {f.os}{f.osv ? ` ${f.osv}` : ""} · {f.browser}{f.bv ? ` ${f.bv.split(".")[0]}` : ""} · {f.mode ?? "browser"} · {f.lang} · {f.screen}
                </span>
                <span className="block text-xs text-faint">
                  {first ? source(first) || "internal" : ""} · {p.vs.length} pages · {p.sessions.length} session{p.sessions.length === 1 ? "" : "s"}{p.dur ? ` · ${mins(p.dur)} on site` : ""} · last seen {when(p.last)} · id {p.vid.slice(0, 6)}
                </span>
              </button>
              {isOpen && (
                <>
                  <div className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                    <div>Device: {f.model || "not shared by this browser"} ({f.device}){f.arch ? ` · ${f.arch}` : ""}</div>
                    <div>System: {f.os} {f.osv ?? ""} · Browser: {f.browser} {f.bv ?? ""} · Opened as: {f.mode ?? "browser"}</div>
                    <div>Screen {f.screen}{f.dpr ? ` at ${f.dpr}x` : ""} · window {f.vp ?? "?"} · touch points {f.touch ?? 0}{f.cpu ? ` · ${f.cpu} CPU cores` : ""}{f.ram ? ` · about ${f.ram} GB memory` : ""}</div>
                    <div>Connection: {f.net || "unknown"} · Timezone {f.tz} · Language {f.lang}</div>
                    <div>First seen on this device: {f.first ? when(f.first) : when(f.t)} · visits: {f.visitNo ?? 1}</div>
                    <div>Place: {[f.city, f.region, f.country].filter(Boolean).join(", ") || "unknown"} · Came from: {f.ref || "direct"}{f.utm ? ` · tag ${f.utm}` : ""}</div>
                  </div>
                  <ol className="mt-3 space-y-1 border-t border-line pt-3 text-sm text-muted">
                    {p.list.map((v, i) => (
                      <li key={i}>
                        <span className="text-faint">{when(v.t)}</span> ·{" "}
                        {v.ev === "play" ? (
                          <span className="text-amber">▶ played {v.song}</span>
                        ) : v.ev === "time" ? (
                          <span className="text-faint">spent {mins(v.dur ?? 0)} on {v.path}</span>
                        ) : (
                          <span className="text-paper">{v.path}</span>
                        )}
                        {v.ref && v.ev !== "time" && v.ev !== "play" && !host(v.ref).includes("sukoonless") ? <span className="text-faint"> (from {v.ref})</span> : null}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
