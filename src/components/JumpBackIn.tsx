"use client";

import { useMemo } from "react";
import type { Song } from "@/lib/types";
import { Thumb } from "./Embeds";
import { Equalizer } from "./Cards";
import { usePlayer } from "./Player";

/** "Continue listening", kept small: one row of what you played last. Hidden until there is something. */
export function JumpBackIn({ songs, className = "" }: { songs: Song[]; className?: string }) {
  const { recentIds, play, current, status } = usePlayer();
  const queue = useMemo(() => {
    const byId = new Map(songs.map((s) => [s.id, s]));
    return recentIds.map((id) => byId.get(id)).filter((s): s is Song => !!s).slice(0, 12);
  }, [recentIds, songs]);
  if (!queue.length) return null;
  return (
    <section aria-label="Continue listening" className={`mx-auto max-w-page px-5 ${className}`}>
      <h2 className="mb-3 font-serif text-2xl text-paper">Continue listening</h2>
      <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 pt-1 pb-1 sm:mx-0 sm:px-0">
        {queue.map((s) => {
          const on = current?.id === s.id;
          return (
            <li key={s.id} className="w-40 shrink-0 snap-start">
              <button type="button" onClick={() => play(s, queue)} aria-label={`Play ${s.title} by ${s.artist}`} className="group block w-full cursor-pointer text-left">
                <span className={`relative block aspect-video w-full overflow-hidden rounded-xl border bg-night-3 ${on ? "border-amber/70" : "border-line group-hover:border-amber/50"}`}>
                  {s.youtubeId && <Thumb id={s.youtubeId} />}
                  {on && status === "playing" && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-night/80 px-2 py-1">
                      <Equalizer />
                    </span>
                  )}
                </span>
                <span className={`mt-2 block truncate text-sm ${on ? "text-amber" : "text-paper"}`}>{s.title}</span>
                <span className="block truncate text-xs text-muted">{s.artist}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
