"use client";

import type { Song } from "@/lib/types";
import { SongCard } from "./Cards";
import { usePlayer } from "./Player";
import { Reveal } from "./Motion";

/** Bollywood film songs that sit beside the sessions. These are the film versions, not Coke Studio recordings. */
export function FromTheFilms({ songs }: { songs: Song[] }) {
  const { playAll } = usePlayer();
  if (!songs.length) return null;
  return (
    <section aria-label="From the films" className="mx-auto mt-24 max-w-page px-5">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">From the films</p>
            <h2 className="mt-2 font-serif text-3xl text-paper sm:text-4xl">Bollywood, beside the sessions</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
              Film songs from the same voices and the same mood, starting with Mohammed Irfan&apos;s Banjaara. These are the film versions, not Coke Studio recordings.
            </p>
          </div>
          <button type="button" className="btn-ghost" onClick={() => playAll(songs)}>
            Play these
          </button>
        </div>
      </Reveal>
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {songs.map((s) => (
          <SongCard key={s.id} song={s} queue={songs} />
        ))}
      </div>
    </section>
  );
}
