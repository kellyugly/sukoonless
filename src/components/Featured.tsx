"use client";

import { useEffect, useMemo, useState } from "react";
import type { Song } from "@/lib/types";
import { Thumb } from "./Embeds";
import { usePlayer } from "./Player";
import { songsFor, usePrefs } from "./Prefs";

const playable = (s: Song) => !!s.youtubeId && !!s.embedOk;

interface Mix {
  id: string;
  name: string;
  line: string;
  pick: (songs: Song[]) => Song[];
}

const quiet = (s: Song) => s.lang === "instrumental";
const jazzy = (s: Song) => s.jazzStyle === "chill" || s.jazzStyle === "cool" || s.jazzStyle === "bossa" || s.jazzStyle === "catjazz";

const MIXES: Mix[] = [
  {
    id: "3am-drive",
    name: "3 AM drive",
    line: "Empty roads, soft beats, nowhere to be.",
    pick: (all) => all.filter((s) => quiet(s) && s.vibe === "solitude" && (s.ambientStyle === "lofi" || s.jazzStyle === "chill")),
  },
  {
    id: "rainy-sunday",
    name: "Rainy Sunday",
    line: "Rain on the glass and something slow on.",
    pick: (all) => all.filter((s) => quiet(s) && (s.ambientStyle === "rain" || (s.vibe === "settling-down" && (s.ambientStyle === "lofi" || s.jazzStyle === "chill")))),
  },
  {
    id: "slow-morning",
    name: "Slow morning",
    line: "The first cup, the window open, no rush.",
    pick: (all) => all.filter((s) => quiet(s) && s.vibe === "good-day" && (s.ambientStyle === "lofi" || s.ambientStyle === "indian" || jazzy(s))),
  },
  {
    id: "raga-night",
    name: "Raga for the night",
    line: "Sitar, flute and santoor for the last hour.",
    pick: (all) => all.filter((s) => s.ambientStyle === "indian" && s.vibe !== "good-day"),
  },
  {
    id: "hindi-after-midnight",
    name: "Hindi, after midnight",
    line: "Old and new songs for when the house is asleep.",
    pick: (all) => all.filter((s) => s.lang === "hindi" && (s.genre === "film" || s.genre === "classic" || s.genre === "indie") && s.moods.some((m) => m === "3am-blues" || m === "quiet-ache" || m === "lonely")),
  },
  {
    id: "coke-top",
    name: "Coke Studio, top 20",
    line: "The sessions most people kept coming back to.",
    pick: (all) => all.filter((s) => !!s.cokeStyle).sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 20),
  },
];

/** Same pick all day, a different one tomorrow. Chosen after the page loads so the server and phone agree. */
export function TonightsPick({ songs, className = "" }: { songs: Song[]; className?: string }) {
  const { lang } = usePrefs();
  const { play, current, status } = usePlayer();
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => setDay(Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)), []);
  const pool = useMemo(
    () => songsFor(songs, lang).filter((s) => playable(s) && !!s.whyItHits && s.lang !== "instrumental" && s.moods.some((m) => m === "sukoon" || m === "3am-blues" || m === "nostalgia" || m === "quiet-ache")),
    [songs, lang],
  );
  if (day === null || !pool.length) return null;
  const song = pool[(day * 7919) % pool.length];
  const on = current?.id === song.id;
  return (
    <section aria-label="Tonight's pick" className={`mx-auto max-w-page px-5 ${className}`}>
      <div className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <button type="button" onClick={() => play(song, [song])} aria-label={`Play ${song.title} by ${song.artist}`} className="group relative block aspect-video w-full shrink-0 cursor-pointer overflow-hidden rounded-xl border border-line bg-night-3 sm:w-64">
          {song.youtubeId && <Thumb id={song.youtubeId} />}
        </button>
        <div className="min-w-0">
          <p className="eyebrow">Tonight&apos;s pick</p>
          <h2 className="mt-2 font-serif text-2xl text-paper">{song.title}</h2>
          <p className="text-sm text-muted">
            {song.artist} · {song.album}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-paper/90 italic">{song.whyItHits}</p>
          <button type="button" onClick={() => play(song, [song])} className="btn-jazz mt-4 !py-2">
            {on && status === "playing" ? "Playing" : "▶ Play it"}
          </button>
        </div>
      </div>
    </section>
  );
}

/** Hand-named mixes with a cover: tap one and it starts. */
export function NamedMixes({ songs, className = "" }: { songs: Song[]; className?: string }) {
  const { lang } = usePrefs();
  const { playAll } = usePlayer();
  const mixes = useMemo(() => {
    const all = songs.filter(playable);
    return MIXES.map((m) => ({ ...m, list: m.pick(all).slice(0, 30) })).filter((m) => m.list.length >= 6);
  }, [songs]);
  void lang;
  if (!mixes.length) return null;
  return (
    <section aria-label="Mixes" className={`mx-auto max-w-page px-5 ${className}`}>
      <h2 className="mb-3 font-serif text-3xl text-paper">Mixes for the hour</h2>
      <ul className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pt-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {mixes.map((m) => (
          <li key={m.id} className="w-56 shrink-0 snap-start sm:w-auto">
            <button type="button" onClick={() => playAll(m.list)} aria-label={`Play ${m.name}, ${m.list.length} songs`} className="group block w-full cursor-pointer text-left">
              <span className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-line bg-night-3 group-hover:border-amber/50">
                {m.list[0].youtubeId && <Thumb id={m.list[0].youtubeId} />}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <span className="absolute inset-x-4 bottom-4">
                  <span className="block font-serif text-2xl leading-tight text-paper">{m.name}</span>
                  <span className="mt-1 block text-xs text-paper/75">{m.line}</span>
                  <span className="mt-2 block text-[0.7rem] tracking-wide text-amber uppercase">{m.list.length} songs</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
