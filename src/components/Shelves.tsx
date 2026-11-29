"use client";

import type { Song } from "@/lib/types";
import { usePlayer } from "./Player";
import { Thumb } from "./Embeds";
import { Equalizer } from "./Cards";
import { Vinyl } from "./Cat";

interface ShelfDef {
  id: string;
  title: string;
  blurb: string;
  pick: (s: Song) => boolean;
}

const isArijit = (s: Song) => /arijit/i.test(s.artist);

const SHELVES: ShelfDef[] = [
  { id: "catjazz", title: "Cat jazz for 3 AM", blurb: "Long, slow instrumental mixes. Put one on and let the night be quiet.", pick: (s) => s.genre === "catjazz" },
  { id: "arijit", title: "Arijit after midnight", blurb: "The voice of a generation's heartbreak.", pick: isArijit },
  { id: "ghazal", title: "The ghazal corner", blurb: "Jagjit, Ghulam Ali, Mehdi Hassan, Nusrat — unhurried and wise.", pick: (s) => s.genre === "ghazal" },
  { id: "classic", title: "Kishore, Lata, Rafi & the classics", blurb: "Old songs that already knew everything you're feeling.", pick: (s) => s.genre === "classic" },
  { id: "film", title: "Bollywood heartbreak", blurb: "Big-screen sadness, from the 90s to now.", pick: (s) => s.genre === "film" && !isArijit(s) },
  { id: "coke", title: "Coke Studio & across the border", blurb: "Sufi, folk and soul from Pakistan's most loved stage.", pick: (s) => s.genre === "coke" },
  { id: "indie", title: "Indie voices", blurb: "Prateek Kuhad, Anuv Jain, The Local Train and friends.", pick: (s) => s.genre === "indie" },
  { id: "english", title: "English heartbreak, soul & blues", blurb: "Etta James, Billie Holiday, Bon Iver and late-night jazz standards.", pick: (s) => s.lang === "english" || s.genre === "jazz" },
];

export function Shelves({ songs }: { songs: Song[] }) {
  const { playAll, play } = usePlayer();

  return (
    <div className="mt-14 space-y-14">
      {SHELVES.map((sh) => {
        const list = songs.filter(sh.pick);
        if (!list.length) return null;
        return (
          <section key={sh.id} aria-labelledby={`shelf-${sh.id}`}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h3 id={`shelf-${sh.id}`} className={`text-2xl text-paper font-serif`}>
                  {sh.title}
                  <span className="ml-3 align-middle text-xs text-faint">{list.length}</span>
                </h3>
                <p className="mt-1 text-sm text-muted">{sh.blurb}</p>
              </div>
              <button type="button" onClick={() => playAll(list)} className="btn-ghost !py-1.5 text-xs">
                <Vinyl className="h-5 w-5" /> Play shelf
              </button>
            </div>
            <div className="shelf">
              {list.map((s) => (
                <ShelfItem key={s.id} song={s} onPlay={() => play(s, list)} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function ShelfItem({ song, onPlay }: { song: Song; onPlay: () => void }) {
  const { current, status } = usePlayer();
  const on = current?.id === song.id;
  return (
    <button type="button" onClick={onPlay} className="card card-peek group block cursor-pointer text-left">
      <span className="relative block aspect-video overflow-hidden rounded-t-2xl bg-night-3">
        {song.youtubeId && <Thumb id={song.youtubeId} />}
        <span className="absolute inset-0 bg-gradient-to-t from-night/80 to-transparent" />
        <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-night/80 py-1 pr-2.5 pl-1 text-[0.68rem] text-paper backdrop-blur">
          <Vinyl className="h-5 w-5" spinning={on && status === "playing"} />
          {on && status === "playing" ? <Equalizer /> : null}
        </span>
      </span>
      <span className="block p-3.5">
        <span className={`block truncate text-paper font-serif text-[1.05rem] ${on ? "!text-amber" : ""}`}>
          {song.title}
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted">{song.artist}</span>
        <span className="block truncate text-[0.7rem] text-faint">
          {song.album}
          {song.genre !== "catjazz" ? ` · ${song.year}` : ""}
        </span>
      </span>
    </button>
  );
}
