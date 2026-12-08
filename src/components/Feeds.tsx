"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { FilterBar, MoreDivider, ZeroNote, useFallback, useFilterActive } from "./FilterBar";
import { foldText, looseMatch } from "@/lib/search";
import { Bookshelf } from "./Shelf";
import type { AmbientStyle, Vibe, Article, ArticleCategory, CokeStyle, Dialogue, DialogueLanguage, DialogueSource, JazzStyle, Meme, MoodPicks, Movie, ShelfItem, Song } from "@/lib/types";
import { DIALOGUE_LANGUAGES, DIALOGUE_SOURCES, VIBES } from "@/lib/types";
import { byMood, useMood } from "./MoodProvider";
import { MoodPills, Pill } from "./MoodPills";
import { ArticleRow, DialogueCard, MemeCard, MovieCard, SongCard, SongRow } from "./Cards";
import { Empty } from "./Home";
import { LoadMore, useInfinite } from "./Infinite";
import { usePlayer } from "./Player";
import { Vinyl } from "./Cat";
import { articlesFor, dialoguesFor, moviesFor, songsFor, usePrefs } from "./Prefs";
import { ContinueListening, MoodRows } from "./Lanes";

function Count({ n, noun }: { n: number; noun: string }) {
  return (
    <p className="text-sm text-faint" aria-live="polite">
      {n} {noun}
      {n === 1 ? "" : "s"}
    </p>
  );
}

/* ---------------------------------------------------------------- Music */

/** Music shelves (genres). Jazz gathers every kind of jazz, cat-jazz mixes included. */
const SHELVES: { id: string; label: string; match: (s: Song) => boolean }[] = [
  { id: "instrumental", label: "Instrumental (no voice)", match: (s) => s.lang === "instrumental" },
  { id: "ambient", label: "Ambient & lo-fi", match: (s) => s.genre === "ambient" },
  { id: "jazz", label: "Jazz", match: (s) => s.genre === "jazz" || s.genre === "catjazz" },
  { id: "blues", label: "Blues & soul", match: (s) => s.genre === "blues" },
  { id: "film", label: "Bollywood", match: (s) => s.genre === "film" },
  { id: "classic", label: "Old gold", match: (s) => s.genre === "classic" },
  { id: "ghazal", label: "Ghazals", match: (s) => s.genre === "ghazal" },
  { id: "coke", label: "Coke Studio", match: (s) => s.genre === "coke" || !!s.cokeStyle },
  { id: "indie", label: "Indie", match: (s) => s.genre === "indie" },
  { id: "pop", label: "English pop & rock", match: (s) => s.genre === "pop" || s.genre === "rock" },
];
const JAZZ: { id: JazzStyle; label: string; hint: string }[] = [
  { id: "catjazz", label: "Cat jazz mixes", hint: "Long, soft night-jazz mixes with a sleepy cat. Put one on and let the room go quiet." },
  { id: "vocal", label: "Vocal jazz", hint: "Billie, Ella, Nat, Chet, Sinatra, Norah, Laufey: voices for the small hours." },
  { id: "soul", label: "Soul jazz", hint: "Warm grooves, Hammond organ and gospel-tinged horns." },
  { id: "cool", label: "Cool & modal", hint: "Miles, Coltrane, Monk, Bill Evans: wordless, slow and deep." },
  { id: "bossa", label: "Bossa nova", hint: "Soft Brazilian guitar and sea-breeze sax." },
];
const AMBIENT: { id: AmbientStyle; label: string; hint: string }[] = [
  { id: "lofi", label: "Lo-fi beats", hint: "Warm, dusty loops for studying, working or lying very still." },
  { id: "desi", label: "Hindi lo-fi", hint: "Old and new film songs, slowed and softened." },
  { id: "piano", label: "Piano & strings", hint: "Einaudi, Yiruma, Richter, Debussy: no words needed." },
  { id: "space", label: "Slow ambient", hint: "Eno, Aphex Twin, Tycho: wide, weightless sound." },
  { id: "rain", label: "Rain & nature", hint: "Rain, fire, waves and birds." },
  { id: "indian", label: "Indian instrumental", hint: "Flute, santoor, sitar and shehnai." },
];
const COKE: { id: CokeStyle; label: string; hint: string }[] = [
  { id: "hindi", label: "Hindi", hint: "Folk, Sufi and indie Hindi sessions from Coke Studio India and Bharat." },
  { id: "bollywood", label: "Bollywood", hint: "Film composers and playback voices on the Coke Studio stage." },
  { id: "pakistani", label: "Pakistani", hint: "Coke Studio Pakistan: Abida, Atif, Ali Sethi and more." },
];
/** Take Coke Studio songs in turns (Hindi, Bollywood, Pakistani) so no one style fills the top. */
function interleaveCoke(list: Song[]): Song[] {
  const lanes = COKE.map((c) => list.filter((s) => s.cokeStyle === c.id));
  const rest = list.filter((s) => !s.cokeStyle);
  const out: Song[] = [];
  for (let i = 0; lanes.some((l) => i < l.length); i++) for (const l of lanes) if (i < l.length) out.push(l[i]);
  return [...out, ...rest];
}
const jazzStyleOf = (s: Song): JazzStyle | undefined => (s.genre === "catjazz" ? "catjazz" : s.jazzStyle);

export function MusicFeed({ songs: all, picks }: { songs: Song[]; picks: MoodPicks }) {
  const { mood } = useMood();
  const { playAll, favs } = usePlayer();
  const { lang, setLang, t } = usePrefs();
  const songs = useMemo(() => songsFor(all, lang), [all, lang]);
  const [view, setView] = useState<"cards" | "list">("cards");
  const [q, setQ] = useState("");
  const [dq, setDq] = useState(""); // debounced, folded query
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const id = window.setTimeout(() => setDq(foldText(q)), 150);
    return () => window.clearTimeout(id);
  }, [q]);
  // "/" focuses the search box (desktop keyboards), unless you're already typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const haystack = useMemo(() => new Map(all.map((s) => [s.id, foldText(`${s.title} ${s.artist} ${s.album} ${s.year}`)])), [all]);
  const [shelf, setShelf] = useState<string | null>(null);
  const [jazz, setJazz] = useState<JazzStyle | null>(null);
  const [coke, setCoke] = useState<CokeStyle | null>(null);
  const [ambient, setAmbient] = useState<AmbientStyle | null>(null);
  const [vibe, setVibe] = useState<Vibe | null>(null);

  // /music/?shelf=jazz (or ?shelf=catjazz) opens straight onto a shelf.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("shelf");
    if (p === "catjazz") {
      setShelf("jazz");
      setJazz("catjazz");
    } else if (p && (p === "saved" || SHELVES.some((x) => x.id === p))) setShelf(p);
  }, []);

  const shelfDef = SHELVES.find((x) => x.id === shelf);
  // pool = this page's own filters (shelf, jazz kind, search); matched = pool narrowed by mood + language.
  const pool = useMemo(() => {
    const out = all.filter(
      (s) =>
        (shelf === "saved" ? favs.includes(s.id) : !shelfDef || shelfDef.match(s)) &&
        (shelf !== "jazz" || !jazz || jazzStyleOf(s) === jazz) &&
        (shelf !== "coke" || !coke || s.cokeStyle === coke) &&
        (shelf !== "ambient" || !ambient || s.ambientStyle === ambient) &&
        (shelf !== "instrumental" || !vibe || s.vibe === vibe) &&
        (!dq || looseMatch(haystack.get(s.id) ?? "", dq)),
    );
    // Saved: most recently hearted first.
    if (shelf === "coke" && !coke) return interleaveCoke(out);
    return shelf === "saved" ? out.sort((a, b) => favs.indexOf(a.id) - favs.indexOf(b.id)) : out;
  }, [all, dq, haystack, shelfDef, shelf, jazz, coke, ambient, vibe, favs]);
  const matched = useMemo(() => {
    const ok = new Set(byMood(songs, mood));
    return pool.filter((s) => ok.has(s));
  }, [pool, songs, mood]);
  const fb = useFallback(matched, pool, useFilterActive());
  const list = fb.items;
  const inf = useInfinite(list, `${mood}|${dq}|${view}|${lang}|${shelf}|${jazz}|${coke}|${ambient}|${vibe}`, view === "list" ? 40 : 12);
  const jazzDef = JAZZ.find((j) => j.id === jazz);
  const cokeDef = COKE.find((c) => c.id === coke);
  const ambientDef = AMBIENT.find((a) => a.id === ambient);
  const vibeDef = VIBES.find((v) => v.id === vibe);
  const pickShelf = (id: string | null) => {
    setShelf(id);
    setJazz(null);
    setCoke(null);
    setAmbient(null);
    setVibe(null);
  };

  return (
    <>
      <FilterBar shown={matched.length} total={pool.length} className="mb-8" />
      <ContinueListening songs={all} className="mb-12" />
      <div className="flex flex-col gap-6">
        <div role="search" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex w-full max-w-xl items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm text-muted focus-within:border-dusk">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input
              ref={searchRef}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setQ("")}
              placeholder="Search title, singer, film or year"
              className="w-full bg-transparent text-base text-paper placeholder:text-faint focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
              aria-label="Search songs by title, singer, film or year"
            />
            {q ? (
              <button type="button" onClick={() => { setQ(""); searchRef.current?.focus(); }} aria-label="Clear search" className="cursor-pointer rounded-full px-1.5 text-lg leading-none text-muted hover:text-paper">
                ×
              </button>
            ) : (
              <kbd className="hidden rounded border border-line px-1.5 text-xs text-faint sm:inline" aria-hidden>/</kbd>
            )}
          </label>
          {dq && (
            <p className="text-sm text-muted" aria-live="polite">
              {list.length} {list.length === 1 ? "result" : "results"}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-jazz" onClick={() => playAll(list)}>
            <Vinyl className="h-8 w-8" /> {t("music.playAll")} {list.length}
          </button>
          <button type="button" className="btn-ghost" onClick={() => playAll(list, { shuffle: true })}>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
            {t("music.shuffle")}
          </button>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <MoodPills />
          <div className="flex items-center gap-4">
            <Count n={list.length} noun="track" />
            <div role="group" aria-label="View" className="flex rounded-full border border-line p-0.5 text-xs">
              {(["cards", "list"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`cursor-pointer rounded-full px-3 py-1 capitalize ${view === v ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
                >
                  {v === "list" ? "Tracklist" : "Cards"}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="card space-y-4 p-5 sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
            <p className="eyebrow w-24 shrink-0 pt-3">Shelf</p>
            <div role="group" aria-label="Music shelf" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <Pill tone="dusk" active={shelf === null} onClick={() => pickShelf(null)}>Everything</Pill>
              <Pill tone="dusk" active={shelf === "saved"} onClick={() => pickShelf(shelf === "saved" ? null : "saved")}>
                Saved{favs.length ? ` · ${favs.length}` : ""}
              </Pill>
              {SHELVES.map((x) => (
                <Pill key={x.id} tone="dusk" active={shelf === x.id} onClick={() => pickShelf(shelf === x.id ? null : x.id)}>
                  
                  {x.label}
                </Pill>
              ))}
            </div>
          </div>
          {shelf === "coke" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <p className="eyebrow w-24 shrink-0 pt-3">Coke Studio</p>
              <div className="min-w-0">
                <div role="group" aria-label="Kind of Coke Studio" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  <Pill active={coke === null} onClick={() => setCoke(null)}>All, mixed</Pill>
                  {COKE.map((c) => (
                    <Pill key={c.id} active={coke === c.id} onClick={() => setCoke(coke === c.id ? null : c.id)}>
                      {c.label}
                    </Pill>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">{cokeDef ? cokeDef.hint : "Hindi, Bollywood and Pakistani sessions, side by side."}</p>
              </div>
            </div>
          )}
          {shelf === "instrumental" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <p className="eyebrow w-24 shrink-0 pt-3">No voice</p>
              <div className="min-w-0">
                <div role="group" aria-label="Instrumental mood" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  <Pill active={vibe === null} onClick={() => setVibe(null)}>All instrumental</Pill>
                  {VIBES.map((v) => (
                    <Pill key={v.id} active={vibe === v.id} onClick={() => setVibe(vibe === v.id ? null : v.id)}>
                      {v.label}
                    </Pill>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">{vibeDef ? vibeDef.line : "Jazz, lo-fi, piano, ragas and rain. Nothing but instruments and weather."}</p>
              </div>
            </div>
          )}
          {shelf === "ambient" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <p className="eyebrow w-24 shrink-0 pt-3">Ambient</p>
              <div className="min-w-0">
                <div role="group" aria-label="Kind of ambient" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  <Pill active={ambient === null} onClick={() => setAmbient(null)}>All ambient</Pill>
                  {AMBIENT.map((a) => (
                    <Pill key={a.id} active={ambient === a.id} onClick={() => setAmbient(ambient === a.id ? null : a.id)}>
                      {a.label}
                    </Pill>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">{ambientDef ? ambientDef.hint : "Music to have on while you rest, work or fall asleep."}</p>
              </div>
            </div>
          )}
          {shelf === "jazz" && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <p className="eyebrow w-24 shrink-0 pt-3">Jazz</p>
              <div className="min-w-0">
                <div role="group" aria-label="Kind of jazz" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                  <Pill active={jazz === null} onClick={() => setJazz(null)}>All jazz</Pill>
                  {JAZZ.map((j) => (
                    <Pill key={j.id} active={jazz === j.id} onClick={() => setJazz(jazz === j.id ? null : j.id)}>
                      {j.label}
                    </Pill>
                  ))}
                </div>
                <p className="mt-3 text-sm text-muted">{jazzDef ? jazzDef.hint : "Every kind of jazz in one place: vocal, soul, cool & modal, bossa nova and the cat-jazz night mixes."}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {!dq && !shelf && <MoodRows picks={picks} songs={all} only={mood} />}

      <div className={`${shelf ? "mt-12" : "mt-20"} mb-2 flex flex-wrap items-end justify-between gap-4`}>
        <h2 className="font-serif text-3xl text-paper">{shelf === "saved" ? "Saved" : shelf === "jazz" ? jazzDef?.label ?? "All jazz" : shelf === "coke" && cokeDef ? `Coke Studio: ${cokeDef.label}` : shelf === "ambient" && ambientDef ? ambientDef.label : shelf === "instrumental" && vibeDef ? `Instrumental: ${vibeDef.label}` : shelfDef ? shelfDef.label : t("music.everything")}</h2>
        <div role="tablist" aria-label="Language" className="flex rounded-full border border-line p-0.5 text-sm">
          {([
            ["both", "All"],
            ["hi", "Hindi & Indie"],
            ["en", "English"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={lang === id}
              onClick={() => setLang(id)}
              className={`cursor-pointer rounded-full px-4 py-1.5 transition-colors ${lang === id ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6">
        {list.length === 0 ? (
          <Empty
            text={dq ? "Nothing found. Try a singer or film name." : shelf === "saved" ? "Nothing saved yet. Tap the heart on any song to keep it here." : undefined}
          />
        ) : view === "cards" ? (
          <>
            {fb.zero && <ZeroNote />}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {inf.shown.map((s, i) => (
                <Fragment key={s.id}>
                  {i === fb.split && <MoreDivider />}
                  <SongCard song={s} queue={list} />
                </Fragment>
              ))}
            </div>
          </>
        ) : (
          <>
            {fb.zero && <ZeroNote />}
            <ol className="card divide-y divide-line/50 p-2">
              {inf.shown.map((s, i) => (
                <Fragment key={s.id}>
                  {i === fb.split && (
                    <li>
                      <MoreDivider className="px-3" />
                    </li>
                  )}
                  <SongRow song={s} queue={list} n={i + 1} />
                </Fragment>
              ))}
            </ol>
          </>
        )}
        {list.length > 0 && <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} />}
      </div>
    </>
  );
}

/* ------------------------------------------------------------ Dialogues */

export function DialoguesVault({ dialogues: all }: { dialogues: Dialogue[] }) {
  const { mood } = useMood();
  const { lang: siteLang } = usePrefs();
  const dialogues = useMemo(() => dialoguesFor(all, siteLang), [all, siteLang]);
  const [lang, setLang] = useState<DialogueLanguage | null>(null);
  const [source, setSource] = useState<DialogueSource | null>(null);

  const pool = useMemo(() => all.filter((d) => (!lang || d.language === lang) && (!source || d.source === source)), [all, lang, source]);
  const matched = useMemo(
    () => byMood(dialogues, mood).filter((d) => (!lang || d.language === lang) && (!source || d.source === source)),
    [dialogues, mood, lang, source],
  );
  const fb = useFallback(matched, pool, useFilterActive());
  const list = fb.items;
  const inf = useInfinite(list, `${mood}|${lang}|${source}|${siteLang}`, 10);

  return (
    <>
      <FilterBar shown={matched.length} total={pool.length} className="mb-6" />
      <div className="card space-y-5 p-5 sm:p-6">
        <FilterRow label="Language">
          <Pill tone="dusk" active={lang === null} onClick={() => setLang(null)}>Any</Pill>
          {DIALOGUE_LANGUAGES.map((l) => (
            <Pill key={l} tone="dusk" active={lang === l} onClick={() => setLang(lang === l ? null : l)}>
              {l}
            </Pill>
          ))}
        </FilterRow>
        <FilterRow label="Source">
          <Pill tone="dusk" active={source === null} onClick={() => setSource(null)}>Any</Pill>
          {DIALOGUE_SOURCES.map((s) => (
            <Pill key={s} tone="dusk" active={source === s} onClick={() => setSource(source === s ? null : s)}>
              {s}
            </Pill>
          ))}
        </FilterRow>
      </div>

      <div className="mt-6 flex justify-end">
        <Count n={list.length} noun="dialogue" />
      </div>
      <div className="mt-4">
        {list.length ? (
          <>
            {fb.zero && <ZeroNote />}
            <div className="grid gap-6 md:grid-cols-2">
              {inf.shown.map((d, i) => (
                <Fragment key={d.id}>
                  {i === fb.split && <MoreDivider />}
                  <DialogueCard d={d} />
                </Fragment>
              ))}
            </div>
            <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} />
          </>
        ) : (
          <Empty text="No dialogues match all of those filters yet." />
        )}
      </div>
    </>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      <p className="eyebrow w-24 shrink-0">{label}</p>
      <div role="group" aria-label={label} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {children}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Watch */

type Region = "all" | "india" | "global";

export function WatchFeed({ movies: all }: { movies: Movie[] }) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const movies = useMemo(() => moviesFor(all, lang), [all, lang]);
  const [region, setRegion] = useState<Region>("all");
  const [format, setFormat] = useState<"all" | Movie["format"]>("all");

  const local = (m: Movie) => {
    const indian = m.origin === "Bollywood" || m.origin === "Indian OTT" || m.origin === "Indian Cinema";
    if (region === "india" && !indian) return false;
    if (region === "global" && indian) return false;
    if (format !== "all" && m.format !== format) return false;
    return true;
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pool = useMemo(() => all.filter(local), [all, region, format]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const matched = useMemo(() => byMood(movies, mood).filter(local), [movies, mood, region, format]);
  const fb = useFallback(matched, pool, useFilterActive());
  const list = fb.items;
  const inf = useInfinite(list, `${mood}|${region}|${format}|${lang}`, 12);

  return (
    <>
      <FilterBar shown={matched.length} total={pool.length} className="mb-6" />
      <div className="card space-y-5 p-5 sm:p-6">
        <FilterRow label="From">
          <Pill tone="dusk" active={region === "all"} onClick={() => setRegion("all")}>Everywhere</Pill>
          <Pill tone="dusk" active={region === "india"} onClick={() => setRegion("india")}>Indian cinema & OTT</Pill>
          <Pill tone="dusk" active={region === "global"} onClick={() => setRegion("global")}>Hollywood & international</Pill>
        </FilterRow>
        <FilterRow label="Format">
          <Pill tone="dusk" active={format === "all"} onClick={() => setFormat("all")}>Both</Pill>
          <Pill tone="dusk" active={format === "Film"} onClick={() => setFormat("Film")}>Films</Pill>
          <Pill tone="dusk" active={format === "Series"} onClick={() => setFormat("Series")}>Series</Pill>
        </FilterRow>
      </div>
      <div className="mt-6 flex justify-end">
        <Count n={list.length} noun="title" />
      </div>
      <div className="mt-4">
        {list.length ? (
          <>
            {fb.zero && <ZeroNote />}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {inf.shown.map((m, i) => (
                <Fragment key={m.id}>
                  {i === fb.split && <MoreDivider />}
                  <MovieCard m={m} />
                </Fragment>
              ))}
            </div>
            <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} />
          </>
        ) : (
          <Empty />
        )}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- Reads */

export function ReadsFeed({
  articles,
  categories,
  shelf,
}: {
  articles: Article[];
  categories: Record<ArticleCategory, { label: string; blurb: string }>;
  shelf: ShelfItem[];
}) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const [cat, setCatState] = useState<ArticleCategory | null | "books">(null);
  const pool = useMemo(() => articlesFor(articles, lang).filter((a) => !cat || cat === "books" || a.category === cat), [articles, cat, lang]);
  const matched = useMemo(() => byMood(pool, mood), [pool, mood]);
  const fb = useFallback(matched, pool, useFilterActive(false));
  const list = fb.items;
  const inf = useInfinite(list, `${mood}|${cat}`, 8);

  // ?tab=books opens the bookshelf directly (old /shelf links point here).
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("tab") === "books") setCatState("books");
  }, []);
  const setCat = (c: ArticleCategory | null | "books") => {
    setCatState(c);
    const u = new URL(window.location.href);
    if (c === "books") u.searchParams.set("tab", "books");
    else u.searchParams.delete("tab");
    window.history.replaceState(null, "", u.toString());
  };

  const tabs = (
    <div role="tablist" aria-label="Categories" className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0">
      <Tab active={cat === null} onClick={() => setCat(null)}>All</Tab>
      {(Object.keys(categories) as ArticleCategory[]).map((c) => (
        <Tab key={c} active={cat === c} onClick={() => setCat(c)}>
          {categories[c].label}
        </Tab>
      ))}
      <Tab active={cat === "books"} onClick={() => setCat("books")}>Books &amp; podcasts</Tab>
    </div>
  );

  if (cat === "books") {
    return (
      <div>
        {tabs}
        <p className="mt-5 mb-8 max-w-2xl font-serif text-lg text-muted italic">
          Novels, poems, essays and podcasts that keep people company — in Hindi and English. Every link goes to a library or a podcast app, never a shop.
        </p>
        <Bookshelf items={shelf} />
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_18rem]">
      <div className="min-w-0">
        <FilterBar shown={matched.length} total={pool.length} usesLang={false} className="mb-6" />
        {tabs}
        {cat && <p className="mt-5 max-w-2xl font-serif text-lg text-muted italic">{categories[cat].blurb}</p>}
        <div className="mt-6">
          {list.length ? (
            <>
              {fb.zero && <ZeroNote usesLang={false} />}
              {inf.shown.map((a, i) => (
                <Fragment key={a.slug}>
                  {i === fb.split && <MoreDivider />}
                  <ArticleRow a={a} />
                </Fragment>
              ))}
              <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} />
            </>
          ) : (
            <Empty />
          )}
        </div>
      </div>

      <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
        <div>
          <p className="eyebrow mb-4">Filter by mood</p>
          <MoodPills />
        </div>
        <div className="card p-5">
          <p className="eyebrow">How we write</p>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            We only draw on what people have said publicly themselves. No speculation, no blame, no “who did it” — just what the headlines missed.
          </p>
        </div>
      </aside>
    </div>
  );
}

function Tab({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`-mb-px shrink-0 cursor-pointer border-b py-3 text-sm whitespace-nowrap transition-colors ${
        active ? "border-amber text-paper" : "border-transparent text-muted hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------- Lighter */

export function LighterFeed({ memes }: { memes: Meme[] }) {
  const { mood } = useMood();
  const matched = useMemo(() => byMood(memes, mood), [memes, mood]);
  const fb = useFallback(matched, memes, useFilterActive(false));
  const list = fb.items;
  const inf = useInfinite(list, `${mood}`, 15);
  return (
    <>
      <FilterBar shown={matched.length} total={memes.length} usesLang={false} className="mb-6" />
      <MoodPills />
      <div className="mt-10">
        {list.length ? (
          <>
            {fb.zero && <ZeroNote usesLang={false} />}
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
              {inf.shown.map((m, i) => (
                <Fragment key={m.id}>
                  {i === fb.split && <MoreDivider />}
                  <MemeCard m={m} />
                </Fragment>
              ))}
            </div>
            <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} />
          </>
        ) : (
          <Empty />
        )}
      </div>
    </>
  );
}
