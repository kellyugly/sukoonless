"use client";

/**
 * No-contact counter. Everything stays in this browser (localStorage);
 * nothing is sent anywhere.
 */
import { useEffect, useState } from "react";
import { Paw } from "./Cat";
import { LofiCatSitting } from "./LofiCat";
import { UnsentTally } from "./DontSend";

const KEY = "sukoonless:no-contact";

interface Saved {
  start: string; // YYYY-MM-DD
  restarts: number;
}

const MILESTONES: { day: number; note: string }[] = [
  { day: 1, note: "Day one. The hardest one. You did it." },
  { day: 3, note: "Three days. The phone still feels heavy in your hand. That's normal." },
  { day: 7, note: "A whole week. Your brain is quietly learning a new shape for your days." },
  { day: 14, note: "Two weeks. Some hours now go by without them in them." },
  { day: 21, note: "Three weeks. Old habits are loosening their grip." },
  { day: 30, note: "A month. Look how far a single month can carry you." },
  { day: 45, note: "Forty-five days. You've been choosing yourself, one day at a time." },
  { day: 60, note: "Two months. The songs might still sting, but they no longer stop you." },
  { day: 90, note: "Ninety days. Something in you has healed that you didn't notice healing." },
  { day: 180, note: "Half a year. Remember day one? You carried that person all the way here." },
  { day: 365, note: "A year. Whatever today feels like — you made it a whole orbit around the sun." },
];

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function daysSince(start: string) {
  const [y, m, d] = start.split("-").map(Number);
  const a = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function NoContactCounter() {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [ready, setReady] = useState(false);
  const [date, setDate] = useState(today());
  const [slipNote, setSlipNote] = useState(false);

  useEffect(() => {
    try {
      const s = window.localStorage.getItem(KEY);
      if (s) setSaved(JSON.parse(s));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  const save = (s: Saved | null) => {
    setSaved(s);
    try {
      if (s) window.localStorage.setItem(KEY, JSON.stringify(s));
      else window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  };

  if (!ready) return <div className="card h-80 animate-pulse" />;

  if (!saved) {
    return (
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_0.8fr]">
        <form
          className="card p-7 sm:p-10"
          onSubmit={(e) => {
            e.preventDefault();
            if (date) save({ start: date, restarts: 0 });
          }}
        >
          <p className="eyebrow">Start counting</p>
          <h2 className="mt-3 font-serif text-3xl text-paper">When did you last text them?</h2>
          <p className="mt-3 text-muted">Pick the day. We&apos;ll count from there, quietly, in this browser only.</p>
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(e) => setDate(e.target.value)}
            className="mt-6 rounded-xl border border-line bg-night px-4 py-3 text-lg text-paper [color-scheme:dark] focus:border-dusk focus:outline-none"
          />
          <div className="mt-6">
            <button type="submit" className="btn-jazz !pl-6">
              <Paw className="h-4 w-4" /> Start the count
            </button>
          </div>
        </form>
        <LofiCatSitting coat="snow" glow={false} className="mx-auto w-full max-w-[13rem]" />
      </div>
    );
  }

  const n = daysSince(saved.start);
  const reached = [...MILESTONES].reverse().find((m) => n >= m.day);
  const next = MILESTONES.find((m) => m.day > n);
  const prevDay = reached?.day ?? 0;
  const pct = next ? Math.min(100, ((n - prevDay) / (next.day - prevDay)) * 100) : 100;

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1fr_0.8fr]">
      <div className="card p-7 text-center sm:p-12">
        <p className="eyebrow">Days of no contact</p>
        <p className="mt-4 font-serif text-[clamp(5rem,16vw,9rem)] leading-none text-paper tabular-nums">{n}</p>
        <p className="mt-2 text-muted">{n === 1 ? "day" : "days"} since {new Date(saved.start + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
        <UnsentTally />

        <p className="mx-auto mt-8 max-w-md font-serif text-xl leading-relaxed text-paper italic">
          {n === 0 ? "Today counts too. Tomorrow will be day one." : reached?.note}
        </p>

        {next && (
          <div className="mx-auto mt-8 max-w-sm text-left">
            <div className="flex justify-between text-xs text-faint">
              <span>Next: day {next.day}</span>
              <span>{next.day - n} to go</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-gradient-to-r from-dusk to-amber transition-[width] duration-700" style={{ width: `${pct}%` }} />
            </div>
          </div>
        )}

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              save({ start: today(), restarts: saved.restarts + 1 });
              setSlipNote(true);
            }}
          >
            I texted them — start again
          </button>
          <button type="button" className="btn-ghost" onClick={() => save(null)}>
            Clear
          </button>
        </div>
        {slipNote && (
          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted">
            Slipping isn&apos;t failing. Healing isn&apos;t a straight line. The count starts again; everything you
            learned on the way here stays.
          </p>
        )}
      </div>

      <div className="space-y-6">
        <div className="card p-6">
          <p className="eyebrow">Milestones</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {MILESTONES.map((m) => (
              <li key={m.day} className={`flex gap-3 ${n >= m.day ? "text-paper" : "text-faint"}`}>
                <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n >= m.day ? "bg-amber" : "border border-line"}`} />
                <span>
                  <span className="tabular-nums">Day {m.day}</span>
                  {n >= m.day && <span className="text-muted"> — {m.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs leading-relaxed text-faint">
          Your count lives only in this browser. Clearing your browser data clears it too. If you&apos;re struggling,
          the helplines at the bottom of every page are there for you.
        </p>
      </div>
    </div>
  );
}
