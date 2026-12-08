"use client";

import Link from "next/link";
import type { Song } from "@/lib/types";
import { COLLECTIONS } from "@/lib/collections";
import { usePlayer } from "./Player";
import { usePlaylists } from "./Playlists";

/** The library at a glance: tap a name to open it, or the round button to just play it. */
export function CollectionTiles({ songs, active, onOpen }: { songs: Song[]; active?: string | null; onOpen?: (id: string) => void }) {
  const { playAll, favs } = usePlayer();
  const { lists } = usePlaylists();
  const mine = new Set([...favs, ...lists.flatMap((p) => p.ids)]);
  const own = songs.filter((s) => mine.has(s.id));
  const tiles = [
    ...COLLECTIONS.map((c) => ({ id: c.id, label: c.label, line: c.line, tone: c.tone, set: songs.filter(c.match) })),
    { id: "mine", label: "My music", line: lists.length ? `Saved songs and ${lists.length} playlist${lists.length === 1 ? "" : "s"}.` : "Your hearts and your own playlists.", tone: "from-amber/15", set: own },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6" aria-label="Collections">
      {tiles.map((t) => {
        const on = active === t.id;
        const cls = `block h-full w-full cursor-pointer p-4 pb-14 text-left`;
        const body = (
          <>
            <span className="block font-serif text-lg leading-tight text-paper">{t.label}</span>
            <span className="mt-1.5 block text-xs leading-relaxed text-muted max-sm:hidden">{t.line}</span>
          </>
        );
        return (
          <li key={t.id} className={`card relative overflow-hidden transition-all duration-300 hover:!border-amber/50 ${on ? "!border-amber/70" : ""}`}>
            <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${t.tone} to-transparent opacity-60`} />
            {onOpen ? (
              <button type="button" onClick={() => onOpen(t.id)} aria-pressed={on} className={`relative ${cls}`}>
                {body}
              </button>
            ) : (
              <Link href={`/music/?shelf=${t.id}`} className={`relative ${cls}`}>
                {body}
              </Link>
            )}
            <span className="pointer-events-none absolute bottom-5 left-4 text-xs text-faint tabular-nums">{t.set.length} songs</span>
            <button
              type="button"
              onClick={() => playAll(t.set, { shuffle: true })}
              disabled={!t.set.length}
              aria-label={`Shuffle ${t.label}`}
              title={`Shuffle ${t.label}`}
              className="absolute right-3 bottom-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-amber text-night transition-transform hover:scale-110 disabled:cursor-default disabled:opacity-30"
            >
              <svg viewBox="0 0 24 24" className="ml-0.5 h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5c.6-.4.6-1.2 0-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5Z" />
              </svg>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
