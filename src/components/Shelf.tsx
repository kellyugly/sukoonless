"use client";

import { Fragment, useMemo, useState } from "react";
import { FilterBar, MoreDivider, ZeroNote, useFallback, useFilterActive } from "./FilterBar";
import type { ShelfItem, ShelfKind } from "@/lib/types";
import { hash } from "@/lib/media";
import { byMood, useMood } from "./MoodProvider";
import { MoodPills, Pill } from "./MoodPills";
import { MoodTags } from "./Cards";
import { usePrefs } from "./Prefs";
import { LoadMore, useInfinite } from "./Infinite";
import { Empty } from "./Home";

const KINDS: { id: ShelfKind | null; label: string }[] = [
  { id: null, label: "Everything" },
  { id: "book", label: "Books" },
  { id: "poetry", label: "Poetry" },
  { id: "essay", label: "Essays" },
  { id: "podcast", label: "Podcasts" },
];

const COVERS = [
  ["#2b3442", "#d9c7a8"],
  ["#3b2a2a", "#e3c39a"],
  ["#233431", "#cfd9c4"],
  ["#3a3046", "#e5d2ea"],
  ["#40342a", "#f0dcc0"],
  ["#22303b", "#c7d6e3"],
  ["#452c23", "#f1d4bd"],
];

function findLink(b: ShelfItem) {
  const q = encodeURIComponent(`${b.title} ${b.by}`);
  if (b.kind === "podcast") return { href: `https://open.spotify.com/search/${q}/podcasts`, label: "Listen ↗" };
  if (b.kind === "essay") return { href: `https://duckduckgo.com/?q=${q}`, label: "Find it ↗" };
  return { href: `https://openlibrary.org/search?q=${q}`, label: "Find it ↗" };
}

/** A drawn cover: no publisher artwork, just colour, type and a little ornament. */
function Cover({ b }: { b: ShelfItem }) {
  const [bg, fg] = COVERS[hash(b.id) % COVERS.length];
  const square = b.kind === "podcast";
  return (
    <div
      className={`relative overflow-hidden rounded-r-md rounded-l-sm shadow-[6px_10px_24px_-10px_#000] ${square ? "aspect-square rounded-md" : "aspect-[3/4]"}`}
      style={{ background: bg, color: fg }}
    >
      {!square && <span className="absolute inset-y-0 left-0 w-2.5 bg-black/25" aria-hidden />}
      <div className={`flex h-full flex-col p-4 ${square ? "items-center justify-center text-center" : "pl-6"}`}>
        {square ? (
          <svg viewBox="0 0 24 24" className="mb-3 h-8 w-8 opacity-80" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        ) : (
          <span className="text-[0.6rem] tracking-[0.2em] uppercase opacity-70">{b.kind === "essay" ? "Essay" : b.kind === "poetry" ? "Poems" : "Book"}</span>
        )}
        <p className={`font-serif leading-tight ${square ? "text-lg" : "mt-auto text-xl"}`}>{b.title}</p>
        <p className="mt-2 text-[0.7rem] opacity-75">{b.by}</p>
      </div>
    </div>
  );
}

export function Bookshelf({ items }: { items: ShelfItem[] }) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const [kind, setKind] = useState<ShelfKind | null>(null);

  const pool = useMemo(() => items.filter((b) => !kind || b.kind === kind), [items, kind]);
  const matched = useMemo(
    () => byMood(pool, mood).filter((b) => lang === "both" || (lang === "hi" ? b.lang === "hindi" : b.lang === "english")),
    [pool, mood, lang],
  );
  const fb = useFallback(matched, pool, useFilterActive());
  const list = fb.items;
  const inf = useInfinite(list, `${mood}|${kind}|${lang}`, 16);

  return (
    <>
      <FilterBar shown={matched.length} total={pool.length} className="mb-6" />
      <div className="card space-y-5 p-5 sm:p-6">
        <div role="group" aria-label="Kind" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
          {KINDS.map((k) => (
            <Pill key={k.label} tone="dusk" active={kind === k.id} onClick={() => setKind(k.id)}>
              {k.label}
            </Pill>
          ))}
        </div>
        <MoodPills />
      </div>

      <p className="mt-6 text-right text-sm text-faint">{list.length} on the shelf</p>

      {list.length ? (
        <>
          {fb.zero && <ZeroNote />}
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
            {inf.shown.map((b, i) => {
              const link = findLink(b);
              return (
                <Fragment key={b.id}>
                {i === fb.split && <MoreDivider />}
                <article className="group flex flex-col">
                  <div className="relative border-b-[10px] border-[#2a221b] pb-0 shadow-[0_8px_0_-4px_#16120e]">
                    <div className="mx-auto w-[78%] transition-transform duration-300 group-hover:-translate-y-1.5">
                      <Cover b={b} />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-1 flex-col">
                    <p className="text-xs text-faint">
                      {b.kind === "podcast" ? "Podcast" : b.kind === "poetry" ? "Poetry" : b.kind === "essay" ? "Essay" : "Book"} · {b.year} ·{" "}
                      {b.lang === "hindi" ? "Hindi / Urdu" : "English"}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-paper/85">{b.note}</p>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                      <MoodTags moods={b.moods.slice(0, 2)} />
                      <a href={link.href} target="_blank" rel="noreferrer" className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-paper">
                        {link.label}
                      </a>
                    </div>
                  </div>
                </article>
                </Fragment>
              );
            })}
          </div>
          <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} doneText="That's the whole shelf for now — suggest a book on the Contribute page." />
        </>
      ) : (
        <Empty text="Nothing on this shelf for that mood yet." />
      )}
    </>
  );
}

