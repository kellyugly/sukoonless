"use client";

import Link from "next/link";
import type { Song } from "@/lib/types";
import { moodLabel } from "@/lib/moods";
import { usePlayer } from "./Player";
import { useMood } from "./MoodProvider";
import { Vinyl } from "./Cat";

/** "Play these": the ten songs on a mood page, one after another. */
export function PlayThese({ songs }: { songs: Song[] }) {
  const { playAll } = usePlayer();
  return (
    <button type="button" onClick={() => playAll(songs)} className="btn-jazz group">
      <Vinyl className="h-9 w-9 transition-transform duration-700 group-hover:rotate-[200deg]" />
      Play these
    </button>
  );
}

/** Under the home mood chips: a quiet way into the chosen mood's own page. */
export function OpenMoodPage({ className = "" }: { className?: string }) {
  const { mood } = useMood();
  if (!mood) return null;
  return (
    <p className={`text-sm ${className}`}>
      <Link href={`/mood/${mood}/`} className="text-paper underline decoration-line underline-offset-4 hover:decoration-amber">
        Open the {moodLabel(mood)} page
      </Link>
    </p>
  );
}
