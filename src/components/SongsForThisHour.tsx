"use client";

import { useEffect, useMemo, useState } from "react";
import type { MoodId, Song } from "@/lib/types";
import { moodLabel } from "@/lib/moods";
import { SongCard } from "./Cards";
import { usePlayer } from "./Player";
import { usePrefs, songsFor } from "./Prefs";
import { Reveal } from "./Motion";

interface Slot {
  name: string;
  line: string;
  moods: MoodId[];
}

/** What the hour of the day tends to call for. Local time, in your own browser. */
function slotFor(h: number): Slot {
  if (h < 4) return { name: "Past midnight", line: "The quiet part of the night. Soft, slow, nobody asking anything.", moods: ["3am-blues", "lonely", "quiet-ache"] };
  if (h < 7) return { name: "Before sunrise", line: "The sky is still deciding. Gentle songs for a slow start.", moods: ["sukoon", "nostalgia", "letting-go"] };
  if (h < 12) return { name: "Morning", line: "Light and easy, so the day does not feel like a push.", moods: ["sukoon", "letting-go", "nostalgia"] };
  if (h < 17) return { name: "Afternoon dip", line: "The heavy middle of the day. Something to lean on.", moods: ["burnt-out", "sukoon", "nostalgia"] };
  if (h < 21) return { name: "Golden hour", line: "Homeward light. Songs for the long walk back.", moods: ["homesick", "nostalgia", "quiet-ache"] };
  return { name: "Late evening", line: "The day is done. Let it settle.", moods: ["quiet-ache", "lonely", "3am-blues"] };
}

/** A small seeded shuffle, so the set is steady within the hour and changes when you ask for another. */
function seeded<T>(list: T[], seed: number): T[] {
  const a = list.slice();
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const clock = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function SongsForThisHour({ songs: all, className = "" }: { songs: Song[]; className?: string }) {
  const { playAll } = usePlayer();
  const { lang } = usePrefs();
  const [now, setNow] = useState<Date | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const hour = now?.getHours() ?? null;
  const slot = hour === null ? null : slotFor(hour);
  const picks = useMemo(() => {
    if (!slot || !now) return [];
    const pool = songsFor(all, lang).filter((s) => s.youtubeId && s.embedOk && s.lang !== "instrumental" && s.moods.some((m) => slot.moods.includes(m)));
    // Songs that match the first (main) mood of the hour rank higher.
    const main = pool.filter((s) => s.moods.includes(slot.moods[0]));
    const rest = pool.filter((s) => !s.moods.includes(slot.moods[0]));
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate() + now.getHours() * 7 + round * 101;
    const first = seeded(main, seed).slice(0, 3);
    const more = seeded(rest, seed + 3).slice(0, 1);
    return [...first, ...more];
  }, [all, lang, slot, now, round]);

  // Reserve the space before the clock is known, so the page does not jump.
  if (!slot || !now) return <section id="this-hour" aria-label="Songs for this hour" className={`mx-auto max-w-page px-5 ${className}`}><div className="card h-72" aria-hidden /></section>;

  return (
    <section id="this-hour" aria-label="Songs for this hour" className={`mx-auto max-w-page px-5 ${className}`}>
      <Reveal>
        <div className="card relative overflow-hidden p-6 sm:p-8">
          <span aria-hidden className="pointer-events-none absolute -top-20 -left-10 h-56 w-56 rounded-full bg-dusk/20 blur-3xl" />
          <div className="relative flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Songs for this hour · {clock(now)}</p>
              <h2 className="mt-2 font-serif text-3xl text-paper sm:text-4xl">{slot.name}</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{slot.line}</p>
              <p className="mt-3 flex flex-wrap gap-2 text-xs text-faint">
                {slot.moods.map((m) => (
                  <span key={m} className="rounded-full border border-line px-2.5 py-0.5">
                    {moodLabel(m)}
                  </span>
                ))}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-jazz" onClick={() => playAll(picks)} disabled={!picks.length}>
                Play this hour
              </button>
              <button type="button" className="btn-ghost" onClick={() => setRound((r) => r + 1)} aria-label="Pick another set of songs for this hour">
                Another set
              </button>
            </div>
          </div>
          {picks.length ? (
            <div className="relative mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {picks.map((s) => (
                <SongCard key={s.id} song={s} queue={picks} />
              ))}
            </div>
          ) : (
            <p className="relative mt-7 text-sm text-muted">Nothing fits this hour in the language you picked. Switch the language at the top to see more.</p>
          )}
        </div>
      </Reveal>
    </section>
  );
}
