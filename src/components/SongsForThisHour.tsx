"use client";

import { useEffect, useMemo, useState } from "react";
import type { MoodId, Song } from "@/lib/types";
import { SongRow } from "./Cards";
import { usePlayer } from "./Player";
import { usePrefs, songsFor } from "./Prefs";
import { usePlaylists } from "./Playlists";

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
  const wrap = `mx-auto max-w-page px-5 ${className}`;
  const { playAll } = usePlayer();
  const { lang } = usePrefs();
  const [now, setNow] = useState<Date | null>(null);
  const [round, setRound] = useState(0);
  const { lists, create, setNotice } = usePlaylists();

  useEffect(() => {
    setNow(new Date());
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const hour = now?.getHours() ?? null;
  const slot = hour === null ? null : slotFor(hour);
  const picks = useMemo(() => {
    if (!slot || !now) return [];
    const pool = songsFor(all, lang).filter((s) => s.youtubeId && s.embedOk && s.lang !== "instrumental" && s.genre !== "ambient" && s.moods.some((m) => slot.moods.includes(m)));
    // Songs that match the first (main) mood of the hour rank higher.
    const main = pool.filter((s) => s.moods.includes(slot.moods[0]));
    const rest = pool.filter((s) => !s.moods.includes(slot.moods[0]));
    const seed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate() + now.getHours() * 7 + round * 101;
    const first = seeded(main, seed).slice(0, 3);
    const more = seeded(rest, seed + 3).slice(0, 1);
    return [...first, ...more];
  }, [all, lang, slot, now, round]);

  const saveSet = () => {
    if (!slot || !picks.length) return;
    const ids = picks.map((s) => s.id);
    const same = lists.find((p) => p.ids.join("|") === ids.join("|"));
    if (same) {
      setNotice({ id: same.id, text: `Already saved as “${same.name}”` });
      return;
    }
    const name = `${slot.name} · ${new Date().toLocaleDateString([], { day: "numeric", month: "short" })}`;
    setNotice({ id: create(name, ids), text: `Saved to My music as “${name}”` });
  };

  // Reserve the space before the clock is known, so the page does not jump.
  if (!slot || !now)
    return (
      <section id="this-hour" aria-label="Songs for this hour" className={wrap}>
        <div className="card h-64" aria-hidden />
      </section>
    );

  return (
    <section id="this-hour" aria-label="Songs for this hour" className={wrap}>
      <div className="card relative overflow-hidden p-5 sm:p-7">
        <span aria-hidden className="pointer-events-none absolute -top-20 -left-10 h-56 w-56 rounded-full bg-dusk/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Songs for this hour · {clock(now)}</p>
            <h2 className="mt-1 font-serif text-2xl text-paper">{slot.name}</h2>
            <p className="mt-1 text-sm text-muted">{slot.line}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn-jazz !py-2" onClick={() => playAll(picks)} disabled={!picks.length}>
              ▶ Play
            </button>
            <button type="button" className="btn-ghost" onClick={() => setRound((r) => r + 1)} aria-label="Pick another set of songs for this hour">
              Another set
            </button>
            <button type="button" className="btn-ghost" onClick={saveSet} disabled={!picks.length} aria-label="Save these songs as a playlist">
              Save as playlist
            </button>
          </div>
        </div>
        <div className="h-3" />
        {picks.length ? (
          <ol className="relative grid grid-cols-1 gap-x-6 md:grid-cols-2">
            {picks.map((s, i) => (
              <SongRow key={s.id} song={s} queue={picks} n={i + 1} wrapOnPhone />
            ))}
          </ol>
        ) : (
          <p className="relative text-sm text-muted">Nothing fits this hour in the language you picked. Switch the language at the top to see more.</p>
        )}
      </div>
    </section>
  );
}
