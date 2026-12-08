"use client";

import Link from "next/link";
import type { Song } from "@/lib/types";
import { CollectionTiles } from "./CollectionTiles";
import { songsFor, usePrefs } from "./Prefs";

/** The music collections, right where you land. */
export function HomeLibrary({ songs }: { songs: Song[] }) {
  const { lang } = usePrefs();
  return (
    <section aria-label="Music collections" className="mx-auto max-w-page px-5 pt-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="font-serif text-3xl text-paper">Listen</h2>
        <Link href="/music/" className="text-sm text-muted hover:text-amber">
          Open the library →
        </Link>
      </div>
      <CollectionTiles songs={songsFor(songs, lang)} />
    </section>
  );
}
