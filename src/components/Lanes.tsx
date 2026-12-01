"use client";

import { useMemo } from "react";
import type { MoodId, MoodPicks, Song } from "@/lib/types";
import { MOODS, moodLabel } from "@/lib/moods";
import { FavButton, usePlayer } from "./Player";
import { Thumb } from "./Embeds";
import { Equalizer, LangBadge } from "./Cards";
import { Vinyl } from "./Cat";
import { usePrefs } from "./Prefs";

/** One row per mood on /music: five hand-picked, verified songs, Hindi and English mixed or by language. */
export function MoodRows({ picks, songs, only }: { picks: MoodPicks; songs: Song[]; only?: MoodId | null }) {
  const byId = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  const { playAll, play } = usePlayer();
  const { lang } = usePrefs();
  const moods = only ? MOODS.filter((m) => m.id === only) : MOODS;
  // All: 3 Hindi/indie + 2 English, interleaved. Hindi or English: five of that language.
  const pick = (p: { hindi: string[]; english: string[] }) => {
    if (lang === "hi") return p.hindi.slice(0, 5);
    if (lang === "en") return p.english.slice(0, 5);
    const h = p.hindi.slice(0, 3);
    const e = p.english.slice(0, 2);
    return [h[0], e[0], h[1], e[1], h[2]].filter(Boolean) as string[];
  };

  return (
    <div className="mt-12 space-y-14">
      {moods.map((mood) => {
        const queue = (picks[mood.id] ? pick(picks[mood.id]) : []).map((id) => byId.get(id)).filter((s): s is Song => !!s);
        if (!queue.length) return null;
        return (
          <section key={mood.id} aria-labelledby={`row-${mood.id}`}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id={`row-${mood.id}`} className="font-serif text-3xl text-paper">
                  {mood.label}
                </h2>
                <p className="mt-1 text-sm text-muted">{mood.hint}</p>
              </div>
              <button type="button" onClick={() => playAll(queue)} className="btn-ghost !py-1.5 text-xs">
                <Vinyl className="h-5 w-5" /> Play these five
              </button>
            </div>
            <div className="no-scrollbar -mx-5 grid snap-x snap-mandatory auto-cols-[minmax(14.5rem,1fr)] grid-flow-col gap-4 overflow-x-auto px-5 pt-1 pb-2 sm:mx-0 sm:px-0 xl:grid-flow-row xl:grid-cols-5">
              {queue.map((song) => (
                <RowCard key={song.id} song={song} mood={mood.id} onPlay={() => play(song, queue)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** "Continue listening": the last songs played on this device (newest first). Hidden when empty. */
export function ContinueListening({ songs, className = "" }: { songs: Song[]; className?: string }) {
  const { recentIds, play } = usePlayer();
  const byId = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  const queue = useMemo(() => recentIds.map((id) => byId.get(id)).filter((s): s is Song => !!s), [recentIds, byId]);
  if (!queue.length) return null;
  return (
    <section aria-labelledby="continue-listening" className={className}>
      <div className="mb-5">
        <h2 id="continue-listening" className="font-serif text-3xl text-paper">
          Continue listening
        </h2>
        <p className="mt-1 text-sm text-muted">What you played last, remembered on this device only.</p>
      </div>
      <div className="no-scrollbar -mx-5 grid snap-x snap-mandatory auto-cols-[minmax(14.5rem,15rem)] grid-flow-col gap-4 overflow-x-auto px-5 pt-1 pb-2 sm:mx-0 sm:px-0">
        {queue.map((song) => (
          <RowCard key={song.id} song={song} mood={song.moods[0]} onPlay={() => play(song, queue)} />
        ))}
      </div>
    </section>
  );
}

function RowCard({ song, mood, onPlay }: { song: Song; mood: MoodId; onPlay: () => void }) {
  const { current, status } = usePlayer();
  const on = current?.id === song.id;
  const playing = on && status === "playing";
  return (
    <article className={`card group relative flex snap-start flex-col ${on ? "!border-amber/50" : ""}`}>
      <button type="button" onClick={onPlay} aria-label={`Play ${song.title} by ${song.artist}`} className="relative block aspect-[16/10] cursor-pointer overflow-hidden rounded-t-2xl bg-night-3">
        {song.youtubeId && <Thumb id={song.youtubeId} />}
        <span className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/20" />
        <span className="absolute bottom-2.5 left-2.5 flex items-center gap-2 rounded-full bg-night/80 py-1 pr-3 pl-1 text-[0.7rem] text-paper backdrop-blur">
          <Vinyl className="h-6 w-6" spinning={playing} />
          {playing ? (
            <>
              <Equalizer /> Playing
            </>
          ) : (
            "Play"
          )}
        </span>
      </button>
      <FavButton song={song} className="absolute top-2 left-2 z-10 bg-night/70 backdrop-blur" />
      <div className="flex flex-1 flex-col p-4">
        <h3 className={`font-serif text-lg leading-snug ${on ? "text-amber" : "text-paper"}`}>{song.title}</h3>
        <p className="mt-0.5 truncate text-xs text-muted">
          {song.artist} · {song.album}
        </p>
        <p className="mt-3 text-[0.85rem] leading-relaxed text-paper/80">{song.whyItHits}</p>
        <span className="mt-auto flex flex-wrap gap-1.5 pt-3">
          <LangBadge song={song} />
          <span className="rounded-full border border-line px-2.5 py-0.5 text-[0.7rem] text-muted">{moodLabel(mood)}</span>
        </span>
      </div>
    </article>
  );
}

