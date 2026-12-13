"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { isLongMix, type MoodId, type MoodPicks, type Song } from "@/lib/types";
import { COLLECTIONS, OLD_SHELVES } from "@/lib/collections";
import { MOODS, moodLabel } from "@/lib/moods";
import { smartSearch } from "@/lib/smartSearch";
import { CollectionTiles } from "./CollectionTiles";
import { MyMusic, PlaylistView, SharedPlaylist } from "./MyMusic";
import { SongCard, SongRow } from "./Cards";
import { Pill } from "./MoodPills";
import { useMood } from "./MoodProvider";
import { songsFor, usePrefs } from "./Prefs";
import { usePlayer } from "./Player";

const PAGE = 20;
type Sort = "curated" | "az" | "new" | "old" | "top";

/** Pakistani, Hindi and Bollywood sessions take turns, so none fills the top. */
function takeTurns(list: Song[]): Song[] {
  const lanes = ["hindi", "bollywood", "pakistani"].map((k) => list.filter((s) => s.cokeStyle === k));
  const out: Song[] = [];
  for (let i = 0; lanes.some((l) => i < l.length); i++) for (const l of lanes) if (i < l.length) out.push(l[i]);
  return [...out, ...list.filter((s) => !s.cokeStyle)];
}

/**
 * The whole music library on one page: search, six collections, and one tidy list at a time.
 * What's open lives in the address (?shelf=coke&sub=pakistani), so Back and shared links work.
 */
export function Library({ songs: all, picks, home }: { songs: Song[]; picks: MoodPicks; home?: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const { mood, setMood } = useMood();
  const { lang, setLang } = usePrefs();
  const { playAll, favs } = usePlayer();

  const asked = params.get("shelf") ?? home ?? null;
  const old = asked ? OLD_SHELVES[asked] : undefined;
  const shelf = old ? old[0] : asked;
  const col = COLLECTIONS.find((c) => c.id === shelf);
  const subId = params.get("sub") ?? params.get("style") ?? old?.[1] ?? null;
  const sub = col?.subs.find((x) => x.id === subId);
  const open = shelf === "saved" || !!col;
  const listId = params.get("list");
  const shared = params.get("share");
  const personal = shelf === "mine" || !!listId || !!shared;

  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("curated");
  const [view, setView] = useState<"list" | "cards">("list");
  const [season, setSeason] = useState("");
  const [length, setLength] = useState<"all" | "short" | "long">("all");
  const [shown, setShown] = useState(PAGE);
  const searchRef = useRef<HTMLInputElement>(null);
  const listTop = useRef<HTMLDivElement>(null);

  useEffect(() => setShown(PAGE), [shelf, subId, q, sort, season, mood, lang, length]);
  useEffect(() => setLength("all"), [shelf]);
  useEffect(() => {
    setSeason("");
    setSort("curated");
  }, [shelf]);
  // "/" jumps to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (next: string | null, nextSub?: string) => {
    setQ("");
    const query = next ? `?shelf=${next}${nextSub ? `&sub=${nextSub}` : ""}` : "";
    router.push(`/music/${query}`, { scroll: false });
    if (next) window.setTimeout(() => listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  };

  const spoken = useMemo(() => songsFor(all, lang), [all, lang]);
  const searching = q.trim().length > 1;

  const inShelf = useMemo(() => {
    if (shelf === "saved") return favs.map((id) => all.find((s) => s.id === id)).filter((s): s is Song => !!s);
    return col ? spoken.filter(col.match) : [];
  }, [shelf, col, spoken, favs, all]);

  const seasons = useMemo(() => (shelf === "coke" ? [...new Map(inShelf.map((s) => [s.album, s.year]))].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])) : []), [shelf, inShelf]);

  const list = useMemo(() => {
    let out = searching ? smartSearch(all, q) : inShelf.filter((s) => (!sub || sub.match(s)) && (!season || s.album === season));
    if (mood) out = out.filter((s) => s.moods.includes(mood));
    if (length !== "all" && !searching) out = out.filter((s) => (length === "long") === isLongMix(s));
    if (sort === "az") return out.slice().sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "new") return out.slice().sort((a, b) => b.year - a.year);
    if (sort === "old") return out.slice().sort((a, b) => a.year - b.year);
    if (sort === "top") return out.slice().sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    return shelf === "coke" && !sub && !searching ? takeTurns(out) : out;
  }, [searching, q, all, inShelf, sub, season, mood, sort, shelf, length]);

  const title = searching ? `Results for “${q.trim()}”` : shelf === "saved" ? "Saved" : sub ? `${col!.label}: ${sub.label}` : col?.label ?? "";
  const select = "cursor-pointer rounded-full border border-line bg-night-2 px-3 py-2 text-sm text-paper outline-none focus:border-dusk";

  return (
    <div>
      <div role="search" className="flex items-center gap-3 rounded-full border border-line bg-night-2/60 px-5 py-3 focus-within:border-amber/60">
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Search the library</span>
          <input
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQ("")}
            placeholder="Song, singer, film or a feeling like “calm piano”"
            className="w-full bg-transparent text-base text-paper outline-none placeholder:text-faint"
          />
        </label>
        {q && (
          <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="cursor-pointer px-1 text-xl leading-none text-muted hover:text-paper">
            ×
          </button>
        )}
      </div>

      <div className="mt-5">
        <CollectionTiles songs={spoken} active={searching ? null : personal || shelf === "saved" ? "mine" : shelf} onOpen={(id) => go(id === shelf && !home ? null : id)} />
      </div>

      <div ref={listTop} className="scroll-mt-20" />

      {personal && !searching ? (
        shared ? (
          <SharedPlaylist songs={all} name={shared} ids={params.get("ids") ?? ""} />
        ) : listId ? (
          <PlaylistView songs={all} id={listId} />
        ) : (
          <MyMusic songs={all} />
        )
      ) : open || searching ? (
        <section aria-label={title} className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto font-serif text-3xl text-paper">
              {title} <span className="text-base text-faint tabular-nums">{list.length}</span>
            </h2>
            <button type="button" className="btn-jazz !py-2" onClick={() => playAll(list)} disabled={!list.length}>
              ▶ Play all
            </button>
            <button type="button" className="btn-ghost" onClick={() => playAll(list, { shuffle: true })} disabled={!list.length}>
              Shuffle
            </button>
            {shelf === "coke" && !searching && (
              <button type="button" className="btn-ghost" onClick={() => playAll([...inShelf].sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 10))}>
                Top 10
              </button>
            )}
          </div>

          {col && !searching && (
            <div role="group" aria-label={`Inside ${col.label}`} className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pt-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <Pill active={!sub} onClick={() => go(col.id)}>
                All
              </Pill>
              {col.subs.map((x) => (
                <Pill key={x.id} active={sub?.id === x.id} onClick={() => go(col.id, x.id)}>
                  {x.label}
                </Pill>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select aria-label="Mood" value={mood ?? ""} onChange={(e) => setMood((e.target.value || null) as MoodId | null)} className={select}>
              <option value="">Any mood</option>
              {MOODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <select aria-label="Order" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={select}>
              <option value="curated">Our order</option>
              <option value="az">A to Z</option>
              <option value="new">Newest first</option>
              <option value="old">Oldest first</option>
              {shelf === "coke" && <option value="top">Most watched</option>}
            </select>
            {(shelf === "ambient" || shelf === "jazz") && !searching && (
              <select aria-label="Length" value={length} onChange={(e) => setLength(e.target.value as "all" | "short" | "long")} className={select}>
                <option value="all">Any length</option>
                <option value="short">Short tracks</option>
                <option value="long">Long mixes</option>
              </select>
            )}
            {seasons.length > 0 && !searching && (
              <select aria-label="Season" value={season} onChange={(e) => setSeason(e.target.value)} className={`${select} max-w-[13rem]`}>
                <option value="">All seasons</option>
                {seasons.map(([name]) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            )}
            <div role="group" aria-label="View" className="ml-auto flex rounded-full border border-line p-0.5 text-xs">
              {(["list", "cards"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`cursor-pointer rounded-full px-3 py-1.5 ${view === v ? "bg-paper text-night" : "text-muted hover:text-paper"}`}>
                  {v === "list" ? "List" : "Cards"}
                </button>
              ))}
            </div>
          </div>

          {list.length === 0 ? (
            <div className="card mt-5 p-8 text-center text-sm text-muted">
              <p>{shelf === "saved" && !favs.length ? "Nothing saved yet. Tap the heart on any song and it lands here." : "Nothing matches that."}</p>
              {(mood || lang !== "both") && (
                <button
                  type="button"
                  className="btn-ghost mt-4"
                  onClick={() => {
                    setMood(null);
                    setLang("both");
                  }}
                >
                  Show every mood and language
                </button>
              )}
            </div>
          ) : view === "list" ? (
            <ol className="card mt-5 divide-y divide-line/50 p-2">
              {list.slice(0, shown).map((s, i) => (
                <SongRow key={s.id} song={s} queue={list} n={i + 1} wrapOnPhone />
              ))}
            </ol>
          ) : (
            <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.slice(0, shown).map((s) => (
                <SongCard key={s.id} song={s} queue={list} />
              ))}
            </div>
          )}
          {shown < list.length && (
            <div className="mt-6 flex justify-center">
              <button type="button" className="btn-ghost" onClick={() => setShown((n) => n + PAGE * 2)}>
                Show more ({list.length - shown} left)
              </button>
            </div>
          )}
        </section>
      ) : (
        <MoodPicksBox songs={all} picks={picks} />
      )}
    </div>
  );
}

/** Five hand-picked songs for one mood at a time, chosen from a single row. */
function MoodPicksBox({ songs, picks }: { songs: Song[]; picks: MoodPicks }) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const { playAll } = usePlayer();
  const [chosen, setChosen] = useState<MoodId>("sukoon");
  const id = mood ?? chosen;
  const queue = useMemo(() => {
    const p = picks[id];
    if (!p) return [];
    const ids = lang === "hi" ? p.hindi : lang === "en" ? p.english : [p.hindi[0], p.english[0], p.hindi[1], p.english[1], p.hindi[2]];
    return ids.slice(0, 5).map((x) => songs.find((s) => s.id === x)).filter((s): s is Song => !!s);
  }, [id, lang, picks, songs]);

  return (
    <section aria-label="Hand-picked by mood" className="card mt-8 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">Hand-picked by mood</p>
          <h2 className="mt-1 font-serif text-2xl text-paper">Five for {moodLabel(id)}</h2>
        </div>
        <button type="button" className="btn-ghost" onClick={() => playAll(queue)} disabled={!queue.length}>
          ▶ Play these five
        </button>
      </div>
      {!mood && (
        <div role="group" aria-label="Choose a mood" className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pt-1 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {MOODS.map((m) => (
            <Pill key={m.id} active={chosen === m.id} onClick={() => setChosen(m.id)}>
              {m.label}
            </Pill>
          ))}
        </div>
      )}
      <ol className="mt-3 divide-y divide-line/50">
        {queue.map((s, i) => (
          <SongRow key={s.id} song={s} queue={queue} n={i + 1} wrapOnPhone />
        ))}
      </ol>
    </section>
  );
}
