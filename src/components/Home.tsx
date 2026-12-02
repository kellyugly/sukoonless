"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Article, Dialogue, Meme, Movie, Song } from "@/lib/types";
import { MOODS } from "@/lib/moods";
import { seeded, shuffle } from "@/lib/media";
import { byMood, useMood } from "./MoodProvider";
import { MoodPills } from "./MoodPills";
import { ArticleTile, DialogueCard, MemeCard, MovieCard, SongCard } from "./Cards";
import { usePlayer } from "./Player";
import { Paw, SleepingCat, StaffDivider, Vinyl } from "./Cat";
import { LofiScene } from "./LofiScene";
import { ShareButton } from "./Share";
import { articlesFor, dialoguesFor, moviesFor, songsFor, usePrefs } from "./Prefs";
import { SukoonMark, WELCOME_LINE } from "./Welcome";
import { FilterBar } from "./FilterBar";
import { OpenMoodPage } from "./MoodPage";

/* ------------------------------------------------------------------ Hero */

export function Hero({ dialogues, songs }: { dialogues: Dialogue[]; songs: Song[] }) {
  const { status } = usePlayer();
  const { t, lang } = usePrefs();
  return (
    <section className="relative mx-auto grid max-w-page items-center gap-10 px-5 pt-8 pb-14 sm:pt-20 lg:grid-cols-[1.25fr_1fr] lg:pb-20">
      {/* On phones the play buttons and mood chips come first; the tagline and quote follow. */}
      <div className="min-w-0 max-sm:flex max-sm:flex-col">
        <p className="eyebrow animate-fade-in">{t("hero.eyebrow")}</p>
        <h1 className="mt-7 animate-fade-in sm:mt-10" aria-label="Sukoonless">
          <SukoonMark size="xl" animate />
        </h1>
        <p className="mt-5 max-w-xl animate-fade-in text-lg leading-relaxed text-muted max-sm:order-3 max-sm:mt-10 sm:text-xl">{t("tagline")}</p>
        <div className="max-sm:order-4">
          <RotatingDialogue dialogues={dialoguesFor(dialogues, lang)} />
        </div>
        <div className="max-sm:order-1">
          <RandomTrack songs={songs} />
          <div className="card mt-6 flex max-w-xl flex-wrap items-center justify-between gap-4 px-5 py-4">
            <p className="font-serif text-lg text-paper">Don&apos;t know what you need tonight?</p>
            <Link href="/tonight/" className="btn-ghost !py-2 text-sm">
              Help me pick
            </Link>
          </div>
        </div>
        <div className="order-2 mt-7 sm:hidden">
          <p className="eyebrow mb-3">{t("mood.ask")}</p>
          <MoodPills />
          <OpenMoodPage className="mt-3" />
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-md lg:max-w-none">
        <div className="absolute inset-8 rounded-full bg-amber/10 blur-3xl" aria-hidden />
        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-[1.75rem] border border-line shadow-[0_40px_120px_-40px_#000]">
          <LofiScene className="block w-full" spinning={status === "playing"} />
        </div>
      </div>
    </section>
  );
}

function RotatingDialogue({ dialogues }: { dialogues: Dialogue[] }) {
  const { mood } = useMood();
  const { t } = usePrefs();
  const pool = useMemo(() => {
    const p = byMood(dialogues, mood);
    return p.length ? p : dialogues;
  }, [dialogues, mood]);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => setI(0), [pool]);
  useEffect(() => {
    if (paused || pool.length < 2) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % pool.length), 7000);
    return () => window.clearInterval(t);
  }, [pool, paused]);

  const d = pool[i % pool.length];
  if (!d) return null;

  return (
    <>
    <p className="mt-12 max-w-xl text-sm text-muted italic">{WELCOME_LINE}</p>
    <div
      className="mt-4 max-w-2xl border-l border-amber/40 pl-6 sm:pl-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="rotating quote"
    >
      <div key={d.id} className="min-h-40 animate-fade-in" aria-live="polite">
        <blockquote className="font-serif text-quote text-paper">“{d.quote}”</blockquote>
        {d.translation && <p className="mt-2 font-serif text-lg text-muted italic">{d.translation}</p>}
        <p className="mt-4 text-sm text-muted">
          <span className="text-paper">{d.character}</span> · {d.title} ({d.year})
        </p>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs text-faint tabular-nums">
          {(i % pool.length) + 1} / {pool.length}
        </span>
        <button type="button" onClick={() => setI((x) => (x + 1) % pool.length)} className="cursor-pointer text-xs text-muted hover:text-paper">
          {t("hero.next")}
        </button>
      </div>
    </div>
    </>
  );
}

function RandomTrack({ songs }: { songs: Song[] }) {
  const { mood } = useMood();
  const { playAll } = usePlayer();
  const { lang, t } = usePrefs();
  // Whatever the visitor has chosen: the current language filter and mood.
  const base = songsFor(songs, lang);

  const go = () => {
    const pool = byMood(base, mood);
    playAll(pool.length ? pool : base, { shuffle: true });
  };

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4 sm:mt-10">
      <button type="button" onClick={go} className="btn-jazz group">
        <Vinyl className="h-9 w-9 transition-transform duration-700 group-hover:rotate-[200deg]" />
        {t("hero.randomAny")}
      </button>
      <button
        type="button"
        onClick={() => playAll(songs.filter((s) => s.lang === "hindi" && s.moods.includes("3am-blues")), { shuffle: true })}
        className="btn-ghost"
      >
        <Vinyl className="h-5 w-5" /> The late-night mix · {songs.filter((s) => s.lang === "hindi" && s.moods.includes("3am-blues")).length} songs
      </button>
      <ShareButton variant="hero" />
      <Link href="/music/" className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
        {t("hero.browse")} · {songsFor(songs, lang).length}
      </Link>
    </div>
  );
}

/* ------------------------------------------------------- Curated preview */

/** Home: "Showing N of M" across songs, lines, films, reads and lighter bits. */
export function HomeFilterBar(props: { songs: Song[]; dialogues: Dialogue[]; movies: Movie[]; articles: Article[]; memes: Meme[] }) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const shown =
    byMood(songsFor(props.songs, lang), mood).length +
    byMood(dialoguesFor(props.dialogues, lang), mood).length +
    byMood(moviesFor(props.movies, lang), mood).length +
    byMood(props.articles, mood).length +
    byMood(props.memes, mood).length;
  const total = props.songs.length + props.dialogues.length + props.movies.length + props.articles.length + props.memes.length;
  return (
    <div className="mx-auto max-w-page px-5">
      <FilterBar shown={shown} total={total} className="mb-10" />
    </div>
  );
}

export function MoodBar() {
  const { t } = usePrefs();
  return (
    <section className="hidden border-y border-line/60 bg-night-2/40 sm:block">
      <div className="mx-auto max-w-page px-5 py-8">
        <p className="eyebrow mb-3">{t("mood.ask")}</p>
        <MoodPills showHint />
        <OpenMoodPage className="mt-2" />
      </div>
    </section>
  );
}

export function CuratedPreview(props: { songs: Song[]; dialogues: Dialogue[]; articles: Article[] }) {
  const { mood } = useMood();
  const { lang, t } = usePrefs();
  const songs = useMemo(() => songsFor(props.songs, lang), [props.songs, lang]);
  const dialogues = useMemo(() => dialoguesFor(props.dialogues, lang), [props.dialogues, lang]);
  const articles = useMemo(() => articlesFor(props.articles, lang), [props.articles, lang]);
  const moodName = MOODS.find((m) => m.id === mood)?.label;
  const moodSongs = useMemo(() => byMood(songs, mood), [songs, mood]);

  const featuredSongs = useMemo(() => {
    const featured = moodSongs.filter((s) => s.featured && s.embedOk);
    const rest = moodSongs.filter((s) => !featured.includes(s) && s.embedOk);
    return [...featured, ...rest, ...moodSongs.filter((s) => !s.embedOk)].slice(0, 3);
  }, [moodSongs]);

  const spotlight = useMemo(() => {
    const m = byMood(dialogues, mood);
    return m.find((d) => d.spotlight) ?? m[0] ?? dialogues.find((d) => d.spotlight) ?? dialogues[0];
  }, [dialogues, mood]);

  const reads = useMemo(() => {
    const m = byMood(articles, mood);
    const trending = m.filter((a) => a.trending);
    return [...trending, ...m.filter((a) => !a.trending)].slice(0, 3);
  }, [articles, mood]);

  return (
    <div className="mx-auto max-w-page space-y-24 px-5 pt-20">
      <Section eyebrow={moodName ? `${t("sec.songsEyebrow")} · ${moodName}` : t("sec.songsEyebrow")} title={t("sec.songs")} href="/music/" cta={t("sec.allMusic")}>
        {featuredSongs.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredSongs.map((s) => (
              <SongCard key={s.id} song={s} queue={moodSongs} />
            ))}
          </div>
        ) : (
          <Empty />
        )}
      </Section>

      <Section eyebrow={t("sec.spotEyebrow")} title={t("sec.spot")} href="/dialogues/" cta={t("sec.vault")}>
        {spotlight && <DialogueCard d={spotlight} large />}
      </Section>

      <Section eyebrow={t("sec.readsEyebrow")} title={t("sec.reads")} href="/reads/" cta={t("sec.allReads")}>
        {reads.length ? (
          <div className="grid gap-6 md:grid-cols-3">
            {reads.map((a) => (
              <ArticleTile key={a.slug} a={a} />
            ))}
          </div>
        ) : (
          <Empty />
        )}
      </Section>
    </div>
  );
}

function Section({ eyebrow, title, href, cta, children }: { eyebrow: string; title: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-2 font-serif text-3xl text-paper sm:text-4xl">{title}</h2>
        </div>
        <Link href={href} className="shrink-0 text-sm text-muted hover:text-amber">
          {cta} →
        </Link>
      </div>
      {children}
    </section>
  );
}

/* ------------------------------------------------------ Late Night Feed */

type FeedItem =
  | { kind: "song"; key: string; item: Song }
  | { kind: "dialogue"; key: string; item: Dialogue }
  | { kind: "movie"; key: string; item: Movie }
  | { kind: "read"; key: string; item: Article }
  | { kind: "meme"; key: string; item: Meme };

const PATTERN: FeedItem["kind"][] = ["song", "dialogue", "movie", "song", "meme", "dialogue", "read", "song", "movie", "dialogue", "meme", "read"];

function buildFeed(n: number, lists: { song: Song[]; dialogue: Dialogue[]; movie: Movie[]; read: Article[]; meme: Meme[] }): FeedItem[] {
  const ptr: Record<string, number> = {};
  const order: Record<string, unknown[]> = {};
  const cycle: Record<string, number> = {};
  const out: FeedItem[] = [];
  const kinds = PATTERN.filter((k) => lists[k].length);
  if (!kinds.length) return out;
  for (let i = 0; out.length < n; i++) {
    const k = kinds[i % kinds.length];
    const src = lists[k] as unknown[];
    if (!order[k] || ptr[k] >= src.length) {
      cycle[k] = (cycle[k] ?? -1) + 1;
      order[k] = shuffle(src, seeded(cycle[k] * 97 + k.length * 13 + 7));
      ptr[k] = 0;
    }
    const item = order[k][ptr[k]++] as { id?: string; slug?: string };
    out.push({ kind: k, key: `${k}-${item.id ?? item.slug}-${cycle[k]}`, item } as FeedItem);
  }
  return out;
}

export function LateNightFeed(props: { songs: Song[]; dialogues: Dialogue[]; movies: Movie[]; articles: Article[]; memes: Meme[] }) {
  const { mood } = useMood();
  const { lang, t } = usePrefs();
  const lists = useMemo(
    () => ({
      song: byMood(songsFor(props.songs, lang), mood),
      dialogue: byMood(dialoguesFor(props.dialogues, lang), mood),
      movie: byMood(moviesFor(props.movies, lang), mood),
      read: byMood(articlesFor(props.articles, lang), mood),
      meme: byMood(props.memes, mood),
    }),
    [props, mood, lang],
  );
  const total = lists.song.length + lists.dialogue.length + lists.movie.length + lists.read.length + lists.meme.length;
  // 8 to start, 8 more per tap of "Keep going". No auto-loading on scroll.
  const [n, setN] = useState(8);
  useEffect(() => setN(8), [mood, lang]);
  const items = useMemo(() => buildFeed(n, lists), [n, lists]);

  const LABEL: Record<FeedItem["kind"], string> = { song: "A song", dialogue: "A line", movie: "Something to watch", read: "A read", meme: "Something lighter" };

  return (
    <section className="mx-auto mt-28 max-w-page px-5">
      <StaffDivider className="mb-12 h-10 w-full" />
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow">{t("feed.eyebrow")}</p>
        <h2 className={`mt-3 text-4xl text-paper sm:text-5xl font-serif`}>{t("feed.title")}</h2>
        <p className="mt-4 text-muted">
          Songs, lines, films, stories and small jokes, shuffled together — {total} pieces and counting, looping gently for as long as you need the company.
        </p>
      </div>

      <ol className="mx-auto mt-14 max-w-2xl space-y-12">
        {items.map((it, idx) => (
          <li key={`${it.key}-${idx}`} className="animate-fade-in">
            <p className="eyebrow mb-3 flex items-center gap-2">
              <Paw className="h-3 w-3 text-amber/70" /> {LABEL[it.kind]}
              {idx > 0 && idx % 36 === 0 && <span className="text-faint normal-case tracking-normal">· another lap around the shelf</span>}
            </p>
            {it.kind === "song" && <SongCard song={it.item} queue={lists.song} />}
            {it.kind === "dialogue" && <DialogueCard d={it.item} />}
            {it.kind === "movie" && <MovieCard m={it.item} />}
            {it.kind === "read" && <ArticleTile a={it.item} />}
            {it.kind === "meme" && <MemeCard m={it.item} />}
          </li>
        ))}
      </ol>
      <div className="mt-8 flex justify-center">
        <button type="button" onClick={() => setN((x) => x + 8)} className="btn-ghost group">
          <Paw className="h-4 w-4 text-amber transition-transform group-hover:-rotate-12" /> Keep going
        </button>
      </div>
    </section>
  );
}

export function Empty({ text }: { text?: string }) {
  const { t } = usePrefs();
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <SleepingCat className="h-auto w-28" />
      <p className="mt-3 font-serif text-lg text-paper">{text ?? t("empty.text")}</p>
      <p className="mt-2 text-sm text-muted">
        Know something that belongs here?{" "}
        <Link href="/contribute/" className="underline decoration-line underline-offset-4 hover:text-paper">
          Add it with a pull request.
        </Link>
      </p>
    </div>
  );
}
