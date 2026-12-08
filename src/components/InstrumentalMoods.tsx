"use client";

import Link from "next/link";
import { VIBES, type Song, type Vibe } from "@/lib/types";
import { usePlayer } from "./Player";
import { Reveal } from "./Motion";

const TONE: Record<Vibe, string> = {
  "no-rush": "from-amber/20",
  "good-day": "from-amber/35",
  unwind: "from-dusk/30",
  solitude: "from-dusk/20",
  "settling-down": "from-paper/10",
};

/** Five one-tap moods of music with no voice. Each shuffles its own set and keeps going. */
export function InstrumentalMoods({ songs, className = "" }: { songs: Song[]; className?: string }) {
  const { playAll, current, queue } = usePlayer();
  return (
    <section aria-label="Instrumental moods, no voice" className={`mx-auto max-w-page px-5 ${className}`}>
      <Reveal>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">No voice, just instruments</p>
            <h2 className="mt-2 font-serif text-3xl text-paper">What kind of quiet?</h2>
          </div>
          <Link href="/music/?shelf=instrumental" className="text-sm text-muted hover:text-amber">
            See them all →
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {VIBES.map((v) => {
            const set = songs.filter((s) => s.vibe === v.id && s.youtubeId && s.embedOk);
            const on = !!current && current.vibe === v.id && queue.length > 1 && queue.every((s) => s.vibe === v.id);
            return (
              <li key={v.id} className="last:max-md:col-span-2">
                <button
                  type="button"
                  onClick={() => playAll(set, { shuffle: true })}
                  disabled={!set.length}
                  aria-label={`Play ${v.label}: ${set.length} instrumentals, shuffled`}
                  className={`card group relative flex h-full w-full cursor-pointer flex-col overflow-hidden p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:!border-amber/50 ${on ? "!border-amber/70" : ""}`}
                >
                  <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${TONE[v.id]} to-transparent opacity-70 group-hover:opacity-100`} />
                  <span className="relative font-serif text-xl text-paper">{v.label}</span>
                  <span className="relative mt-2 text-xs leading-relaxed text-muted">{v.line}</span>
                  <span className="relative mt-auto pt-4 text-xs text-amber">
                    {on ? "Playing now" : "▶ Play"} · {set.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Reveal>
    </section>
  );
}
