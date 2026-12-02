"use client";

/**
 * /for-you/?s=<song or line id>&m=<note>&f=<from>: a little gift page. The note comes from the
 * link only and is shown as plain text.
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dialogue, Song } from "@/lib/types";
import { usePlayer } from "./Player";
import { DialogueCard } from "./Cards";
import { Thumb } from "./Embeds";
import { Vinyl } from "./Cat";

/** Plain, single-spaced text with no control characters, cut to a sensible length. */
const plain = (v: string | null, max: number) =>
  (v ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

type Gift = { song: Song } | { dialogue: Dialogue };

export function ForYou({ songs, dialogues }: { songs: Song[]; dialogues: Dialogue[] }) {
  const [state, setState] = useState<{ gift: Gift; note: string; from: string; lost: boolean } | null>(null);
  const { play } = usePlayer();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("s") ?? "";
    const song = songs.find((s) => s.id === id);
    const dialogue = song ? undefined : dialogues.find((d) => d.id === id);
    let gift: Gift;
    let lost = false;
    if (song) gift = { song };
    else if (dialogue) gift = { dialogue };
    else {
      lost = true;
      const pool = songs.filter((s) => s.youtubeId && s.embedOk);
      gift = { song: pool[Math.floor(Math.random() * pool.length)] };
    }
    setState({ gift, note: plain(q.get("m"), 200), from: plain(q.get("f"), 40), lost });
  }, [songs, dialogues]);

  if (!state) return <div className="min-h-[50vh]" aria-hidden />;
  const { gift, note, from, lost } = state;

  return (
    <div className="mx-auto max-w-2xl animate-fade-in px-5 pt-16 pb-10 text-center sm:pt-24">
      {lost ? (
        <p className="font-serif text-2xl text-paper sm:text-3xl">This one got lost on the way. Here&apos;s something else.</p>
      ) : (
        <>
          <h1 className="font-serif text-4xl leading-tight text-paper sm:text-5xl">{from ? `${from} thought of you tonight.` : "Someone thought of you tonight."}</h1>
          {note && <p className="mx-auto mt-8 max-w-xl font-serif text-2xl leading-relaxed whitespace-pre-wrap text-paper/90 italic">“{note}”</p>}
        </>
      )}

      <div className="mt-12 text-left">
        {"song" in gift ? (
          <div className="card overflow-hidden">
            <div className="relative aspect-video w-full overflow-hidden bg-night-3">
              {gift.song.youtubeId && <Thumb id={gift.song.youtubeId} />}
              <span className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" />
            </div>
            <div className="p-6">
              <h2 className="font-serif text-2xl text-paper">{gift.song.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {gift.song.artist} · {gift.song.album}
              </p>
              <p className="mt-4 border-l-2 border-amber/50 pl-4 text-[0.95rem] leading-relaxed text-paper/90">{gift.song.whyItHits}</p>
              <button type="button" onClick={() => play(gift.song)} className="btn-jazz group mt-6">
                <Vinyl className="h-9 w-9 transition-transform duration-700 group-hover:rotate-[200deg]" />
                Play
              </button>
            </div>
          </div>
        ) : (
          <DialogueCard d={gift.dialogue} />
        )}
      </div>

      <p className="mt-12">
        <Link href="/" className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
          Sit a while longer
        </Link>
      </p>
    </div>
  );
}
