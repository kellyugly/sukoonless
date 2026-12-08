"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { FilterBar, MoreDivider, ZeroNote, useFallback, useFilterActive } from "./FilterBar";
import { Bookshelf } from "./Shelf";
import type { Article, ArticleCategory, Dialogue, DialogueLanguage, DialogueSource, Meme, Movie, ShelfItem } from "@/lib/types";
import { DIALOGUE_LANGUAGES, DIALOGUE_SOURCES } from "@/lib/types";
import { byMood, useMood } from "./MoodProvider";
import { MoodPills, Pill } from "./MoodPills";
import { ArticleRow, DialogueCard, MemeCard, MovieCard } from "./Cards";
import { Empty } from "./Home";
import { LoadMore, useInfinite } from "./Infinite";
import { articlesFor, dialoguesFor, moviesFor, usePrefs } from "./Prefs";

function Count({ n, noun }: { n: number; noun: string }) {
  return (
    <p className="text-sm text-faint" aria-live="polite">
      {n} {noun}
      {n === 1 ? "" : "s"}
    </p>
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
