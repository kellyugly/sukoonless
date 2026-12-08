"use client";

import { useMemo } from "react";
import type { Song } from "@/lib/types";
import { SongRow } from "./Cards";
import { usePlayer } from "./Player";
import { songsFor, usePrefs } from "./Prefs";

const names = (a: string) => a.toLowerCase().split(/,|&| · /).map((n) => n.trim()).filter((n) => n.length > 2);

/**
 * Picks that follow your listening: songs sharing a singer, a mood or a shelf with what you
 * played or saved lately. Worked out in your browser; nothing about you is sent anywhere.
 */
export function BecauseYouPlayed({ songs: all, className = "" }: { songs: Song[]; className?: string }) {
  const { recentIds, favs, playAll } = usePlayer();
  const { lang } = usePrefs();

  const { seed, picks } = useMemo(() => {
    const byId = new Map(all.map((s) => [s.id, s]));
    const history = [...recentIds.slice(0, 8), ...favs.slice(0, 8)].map((id) => byId.get(id)).filter((s): s is Song => !!s);
    if (!history.length) return { seed: null, picks: [] as Song[] };
    const heard = new Set([...recentIds, ...favs]);
    const singers = new Set(history.flatMap((s) => names(s.artist)));
    const moods = new Map<string, number>();
    const shelves = new Map<string, number>();
    for (const s of history) {
      for (const m of s.moods) moods.set(m, (moods.get(m) ?? 0) + 1);
      const g = s.cokeStyle ?? s.genre ?? "";
      shelves.set(g, (shelves.get(g) ?? 0) + 1);
    }
    const score = (s: Song) =>
      (names(s.artist).some((n) => singers.has(n)) ? 6 : 0) +
      (shelves.get(s.cokeStyle ?? s.genre ?? "") ?? 0) +
      s.moods.reduce((t, m) => t + (moods.get(m) ?? 0), 0) / s.moods.length;
    const ranked = songsFor(all, lang)
      .filter((s) => !heard.has(s.id) && s.youtubeId && s.embedOk)
      .map((s) => ({ s, v: score(s) }))
      .sort((a, b) => b.v - a.v);
    // No more than one per singer, so the row has some range.
    const used = new Set<string>();
    const out: Song[] = [];
    for (const { s } of ranked) {
      const who = names(s.artist)[0] ?? s.artist;
      if (used.has(who)) continue;
      used.add(who);
      out.push(s);
      if (out.length === 4) break;
    }
    return { seed: history[0], picks: out };
  }, [all, recentIds, favs, lang]);

  if (!seed || !picks.length) return null;
  return (
    <section aria-label="Picked for you" className={`mx-auto max-w-page px-5 ${className}`}>
      <div className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">Picked for you</p>
            <h2 className="mt-1 font-serif text-2xl text-paper">Because you played “{seed.title}”</h2>
          </div>
          <button type="button" className="btn-ghost" onClick={() => playAll(picks)}>
            ▶ Play these
          </button>
        </div>
        <ol className="mt-3 grid grid-cols-1 gap-x-6 md:grid-cols-2">
          {picks.map((s, i) => (
            <SongRow key={s.id} song={s} queue={picks} n={i + 1} wrapOnPhone />
          ))}
        </ol>
      </div>
    </section>
  );
}
