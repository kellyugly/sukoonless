"use client";

import { useEffect, useMemo, useState } from "react";
import type { CokeStyle, Song } from "@/lib/types";
import { MOODS, moodLabel } from "@/lib/moods";
import type { MoodId } from "@/lib/types";
import { Pill } from "./MoodPills";
import { SongCard, SongRow } from "./Cards";
import { usePlayer } from "./Player";
import { CountUp, Reveal } from "./Motion";

const STYLES: { id: CokeStyle; label: string; line: string; tone: string }[] = [
  { id: "hindi", label: "Hindi", line: "Folk, Sufi and indie Hindi from Coke Studio India and Bharat.", tone: "from-amber/25" },
  { id: "bollywood", label: "Bollywood", line: "Film composers and playback voices on the Coke Studio stage.", tone: "from-dusk/30" },
  { id: "pakistani", label: "Pakistani", line: "Coke Studio Pakistan: Abida, Atif, Ali Sethi and more.", tone: "from-paper/15" },
];

type Sort = "mixed" | "top" | "new" | "old";

const compact = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${Math.round(n / 1e6)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));

function interleave(list: Song[]): Song[] {
  const lanes = STYLES.map((c) => list.filter((s) => s.cokeStyle === c.id));
  const out: Song[] = [];
  for (let i = 0; lanes.some((l) => i < l.length); i++) for (const l of lanes) if (i < l.length) out.push(l[i]);
  return out;
}

export function CokeStudioHub({ songs }: { songs: Song[] }) {
  const { playAll, play } = usePlayer();
  const [style, setStyle] = useState<CokeStyle | null>(null);
  const [mood, setMood] = useState<MoodId | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("mixed");
  const [season, setSeason] = useState("");
  const [shown, setShown] = useState(12);

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("style");
    if (s === "hindi" || s === "bollywood" || s === "pakistani") setStyle(s);
  }, []);
  const pick = (s: CokeStyle | null) => {
    setStyle(s);
    setShown(12);
    const url = new URL(window.location.href);
    if (s) url.searchParams.set("style", s);
    else url.searchParams.delete("style");
    window.history.replaceState(null, "", url);
  };

  // Every season and album on the shelf, oldest first, with how many sessions each has.
  const seasons = useMemo(() => {
    const m = new Map<string, { year: number; n: number }>();
    for (const s of songs) {
      const cur = m.get(s.album);
      if (cur) cur.n++;
      else m.set(s.album, { year: s.year, n: 1 });
    }
    return [...m.entries()].sort((a, b) => a[1].year - b[1].year || a[0].localeCompare(b[0]));
  }, [songs]);
  const counts = useMemo(() => Object.fromEntries(STYLES.map((c) => [c.id, songs.filter((s) => s.cokeStyle === c.id).length])) as Record<CokeStyle, number>, [songs]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    let out = songs.filter(
      (s) =>
        (!style || s.cokeStyle === style) &&
        (!season || s.album === season) &&
        (!mood || s.moods.includes(mood)) &&
        (!t || `${s.title} ${s.artist} ${s.album} ${s.year}`.toLowerCase().includes(t)),
    );
    if (sort === "top") out = out.slice().sort((a, b) => (b.views ?? 0) - (a.views ?? 0));
    else if (sort === "new") out = out.slice().sort((a, b) => b.year - a.year);
    else if (sort === "old") out = out.slice().sort((a, b) => a.year - b.year);
    else if (!style) out = interleave(out);
    return out;
  }, [songs, style, season, mood, q, sort]);
  const top10 = useMemo(() => songs.filter((s) => s.views && s.youtubeId && s.embedOk).sort((a, b) => (b.views ?? 0) - (a.views ?? 0)).slice(0, 10), [songs]);
  const playable = useMemo(() => list.filter((s) => s.youtubeId && s.embedOk), [list]);
  const surprise = () => {
    if (!playable.length) return;
    play(playable[Math.floor(Math.random() * playable.length)], playable);
  };
  const reset = () => {
    pick(null);
    setMood(null);
    setQ("");
    setSort("mixed");
    setSeason("");
  };
  const filtered = !!(style || mood || q || season || sort !== "mixed");

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-3">
        {STYLES.map((c, n) => (
          <Reveal key={c.id} delay={n * 90}>
            <button
              type="button"
              onClick={() => pick(style === c.id ? null : c.id)}
              aria-pressed={style === c.id}
              className={`card group relative w-full cursor-pointer overflow-hidden p-6 text-left transition-all duration-300 hover:-translate-y-0.5 ${style === c.id ? "!border-amber/60" : ""}`}
            >
              <span aria-hidden className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${c.tone} to-transparent opacity-60 transition-opacity group-hover:opacity-100`} />
              <span className="relative block">
                <span className="eyebrow">{style === c.id ? "Showing" : "Tap to filter"}</span>
                <span className="mt-2 block font-serif text-3xl text-paper">{c.label}</span>
                <span className="mt-3 block text-sm leading-relaxed text-muted">{c.line}</span>
                <span className="mt-5 flex items-baseline gap-2">
                  <CountUp to={counts[c.id]} className="font-serif text-4xl text-amber" />
                  <span className="text-xs text-faint">sessions</span>
                </span>
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {top10.length > 0 && (
        <Reveal>
          <section aria-label="Most watched Coke Studio sessions" className="card mt-10 p-5 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Top 10</p>
                <h2 className="mt-1 font-serif text-3xl text-paper">The most-watched sessions</h2>
              </div>
              <button type="button" className="btn-ghost" onClick={() => playAll(top10)}>
                Play the top 10
              </button>
            </div>
            <ol className="mt-5 grid gap-x-8 md:grid-cols-2">
              {top10.map((s, n) => (
                <SongRow key={s.id} song={s} queue={top10} n={n + 1} wrapOnPhone meta={`${compact(s.views ?? 0)} views`} />
              ))}
            </ol>
          </section>
        </Reveal>
      )}

      <div className="mt-10 flex flex-col gap-5" role="search">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex w-full max-w-md items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm text-muted focus-within:border-dusk">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setShown(12);
              }}
              placeholder="Search a song, singer or season"
              aria-label="Search Coke Studio"
              className="w-full bg-transparent text-paper outline-none placeholder:text-faint"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="sr-only sm:not-sr-only">Season</span>
            <select
              value={season}
              onChange={(e) => {
                setSeason(e.target.value);
                setShown(12);
              }}
              aria-label="Filter by season"
              className="max-w-[14rem] cursor-pointer rounded-full border border-line bg-night-2 px-3 py-2 text-sm text-paper outline-none focus:border-dusk"
            >
              <option value="">All seasons</option>
              {seasons.map(([name, v]) => (
                <option key={name} value={name}>
                  {name} ({v.n})
                </option>
              ))}
            </select>
          </label>
          <div role="group" aria-label="Sort" className="flex rounded-full border border-line p-0.5 text-sm">
            {(
              [
                ["mixed", "Mixed"],
                ["top", "Most watched"],
                ["new", "Newest"],
                ["old", "Oldest"],
              ] as [Sort, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={sort === id}
                onClick={() => setSort(id)}
                className={`cursor-pointer rounded-full px-3 py-1 transition-colors ${sort === id ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-label="Mood" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Pill active={mood === null} onClick={() => setMood(null)}>
            Any mood
          </Pill>
          {MOODS.map((m) => (
            <Pill key={m.id} active={mood === m.id} onClick={() => setMood(mood === m.id ? null : m.id)}>
              {m.label}
            </Pill>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="btn-jazz" onClick={() => playAll(playable)} disabled={!playable.length}>
            Play {style ? STYLES.find((c) => c.id === style)?.label : "everything"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => playAll(playable, { shuffle: true })} disabled={!playable.length}>
            Shuffle
          </button>
          <button type="button" className="btn-ghost" onClick={surprise} disabled={!playable.length}>
            Surprise me
          </button>
          {filtered && (
            <button type="button" className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper" onClick={reset}>
              Clear filters
            </button>
          )}
          <p className="ml-auto text-sm text-faint" aria-live="polite">
            {list.length} {list.length === 1 ? "session" : "sessions"}
            {mood ? ` · ${moodLabel(mood)}` : ""}
          </p>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-12 rounded-2xl border border-line p-8 text-center text-muted">Nothing matches that mix. Try another mood or clear the filters.</p>
      ) : (
        <>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.slice(0, shown).map((s) => (
              <SongCard key={s.id} song={s} queue={playable} />
            ))}
          </div>
          {shown < list.length && (
            <div className="mt-10 flex justify-center">
              <button type="button" className="btn-ghost" onClick={() => setShown((n) => n + 12)}>
                Show more ({list.length - shown} left)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
