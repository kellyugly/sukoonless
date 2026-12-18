"use client";

import { useMemo, useState } from "react";
import type { Visit } from "@/lib/visits";

const when = (t: number) => new Date(t).toLocaleString();

export default function Admin() {
  const [pw, setPw] = useState("");
  const [visits, setVisits] = useState<Visit[] | null>(null);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  async function load() {
    setErr("");
    const r = await fetch("/api/admin", { method: "POST", body: JSON.stringify({ password: pw }) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error ?? "Something went wrong.");
    setVisits(j.visits);
  }

  const people = useMemo(() => {
    const m = new Map<string, Visit[]>();
    for (const v of visits ?? []) m.set(v.vid, [...(m.get(v.vid) ?? []), v]);
    return [...m.entries()].map(([vid, list]) => ({ vid, list: list.sort((a, b) => a.t - b.t) })).sort((a, b) => b.list[b.list.length - 1].t - a.list[a.list.length - 1].t);
  }, [visits]);

  const count = (key: keyof Visit) => {
    const c = new Map<string, number>();
    for (const p of people) c.set(String(p.list[0][key]) || "unknown", (c.get(String(p.list[0][key]) || "unknown") ?? 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k} ${n}`).join(" · ");
  };

  if (!visits)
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

  return (
    <main className="mx-auto max-w-page px-5 py-12">
      <meta name="robots" content="noindex" />
      <h1 className="font-serif text-3xl text-paper">Visitor log</h1>
      <p className="mt-2 text-sm text-muted">
        {people.length} visitors · {visits.length} page views (latest 20,000). A visitor is one browser on one device, so the same person on two devices counts twice.
      </p>
      <dl className="mt-4 space-y-1 text-sm text-muted">
        <div>Countries: {count("country")}</div>
        <div>Cities: {count("city")}</div>
        <div>Devices: {count("device")}</div>
        <div>Browsers: {count("browser")}</div>
        <div>Language: {count("lang")}</div>
        <div>Models: {count("model")}</div>
        <div>Opened as: {count("mode")}</div>
        <div>New vs returning: {people.filter((p) => (p.list[0].visitNo ?? 1) <= 1).length} new · {people.filter((p) => (p.list[0].visitNo ?? 1) > 1).length} returning</div>
      </dl>
      <ul className="mt-6 space-y-2">
        {people.map((p) => {
          const f = p.list[0];
          const last = p.list[p.list.length - 1];
          const isOpen = open === p.vid;
          return (
            <li key={p.vid} className="card p-4">
              <button type="button" onClick={() => setOpen(isOpen ? null : p.vid)} className="w-full cursor-pointer text-left">
                <span className="text-paper">{[f.city, f.region, f.country].filter(Boolean).join(", ") || "Unknown place"}</span>
                <span className="ml-2 rounded-full bg-amber-soft px-2 py-0.5 text-[11px] text-amber">{(f.visitNo ?? 1) <= 1 ? "New" : `Returning · visit ${f.visitNo}`}</span>
                <span className="block text-sm text-muted">
                  {f.model || f.device} · {f.os}{f.osv ? ` ${f.osv}` : ""} · {f.browser}{f.bv ? ` ${f.bv.split(".")[0]}` : ""} · {f.mode ?? "browser"} · {f.lang} · {f.screen}
                </span>
                <span className="block text-xs text-faint">
                  First came from {f.ref ? new URL(f.ref, "http://x").hostname : "a direct visit"} · {p.list.length} pages · last seen {when(last.t)} · id {p.vid.slice(0, 6)}
                </span>
              </button>
              {isOpen && (
                <>
                <div className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                  <div>Device: {f.model || "not shared by this browser"} ({f.device}){f.arch ? ` · ${f.arch}` : ""}</div>
                  <div>System: {f.os} {f.osv ?? ""} · Browser: {f.browser} {f.bv ?? ""} · Opened as: {f.mode ?? "browser"}</div>
                  <div>Screen {f.screen}{f.dpr ? ` at ${f.dpr}x` : ""} · window {f.vp ?? "?"} · touch points {f.touch ?? 0}{f.cpu ? ` · ${f.cpu} CPU cores` : ""}{f.ram ? ` · about ${f.ram} GB memory` : ""}</div>
                  <div>Connection: {f.net || "unknown"} · Timezone {f.tz} · Language {f.lang}</div>
                  <div>First seen on this device: {f.first ? when(f.first) : when(f.t)} · visits: {f.visitNo ?? 1} · {(f.visitNo ?? 1) <= 1 ? "a new visitor" : "came back"}</div>
                  <div>Place: {[f.city, f.region, f.country].filter(Boolean).join(", ") || "unknown"} (approximate, from the network)</div>
                </div>
                <ol className="mt-3 space-y-1 border-t border-line pt-3 text-sm text-muted">
                  {p.list.map((v, i) => (
                    <li key={i}>
                      <span className="text-faint">{when(v.t)}</span> · <span className="text-paper">{v.path}</span>
                      {v.ref && i === 0 ? <span className="text-faint"> (from {v.ref})</span> : null}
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
