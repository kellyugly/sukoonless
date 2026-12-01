"use client";

/**
 * Tonight: three gentle questions, one per screen, then a small mix to keep you company.
 */
import { useEffect, useMemo, useState } from "react";
import type { Article, Dialogue, MoodId, Movie, Song } from "@/lib/types";
import type { Lang } from "@/lib/i18n";
import { MOODS } from "@/lib/moods";
import { HELP_OPTIONS, LANG_OPTIONS, TONIGHT_KEY, pickLine, pickQueue, pickWatchOrRead, type Help, type KeptTonight } from "@/lib/tonight";
import { loadLocal, saveLocal } from "@/lib/store";
import { useMood } from "./MoodProvider";
import { usePrefs } from "./Prefs";
import { usePlayer } from "./Player";
import { ArticleTile, DialogueCard, MovieCard, SongRow } from "./Cards";
import { Vinyl } from "./Cat";

const QUESTIONS = ["How does tonight feel?", "What would help right now?", "Hindi, English or both?"];

export function Tonight({ songs, dialogues, movies, articles }: { songs: Song[]; dialogues: Dialogue[]; movies: Movie[]; articles: Article[] }) {
  const [step, setStep] = useState(0); // 0-2 questions, 3 = result
  const [mood, setMoodAnswer] = useState<MoodId | null>(null);
  const [help, setHelp] = useState<Help | null>(null);
  const [lang, setLangAnswer] = useState<Lang | null>(null);
  const [round, setRound] = useState(0);
  const [kept, setKept] = useState<KeptTonight | null>(null);
  const [justKept, setJustKept] = useState(false);
  const { setMood } = useMood();
  const { setLang } = usePrefs();
  const { playAll, startSleep } = usePlayer();

  useEffect(() => setKept(loadLocal<KeptTonight | null>(TONIGHT_KEY, null)), []);

  const byId = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  const keptSongs = useMemo(() => (kept ? kept.ids.map((id) => byId.get(id)).filter((s): s is Song => !!s) : []), [kept, byId]);

  const result = useMemo(() => {
    if (step !== 3 || !mood || !help || !lang) return null;
    return {
      queue: pickQueue(songs, mood, help, lang),
      line: pickLine(dialogues, mood, lang),
      extra: pickWatchOrRead(movies, articles, mood, lang),
    };
    // `round` gives fresh picks for the same answers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, mood, help, lang, round, songs, dialogues, movies, articles]);

  const finish = (l: Lang) => {
    setLangAnswer(l);
    // The answers become the site's filters, so every page follows tonight's choice.
    if (mood) setMood(mood);
    setLang(l);
    setJustKept(false);
    setStep(3);
  };

  const play = () => {
    if (!result?.queue.length) return;
    playAll(result.queue);
    if (help === "sleep") startSleep(30);
  };

  const keep = () => {
    if (!result || !mood || !help || !lang) return;
    const k: KeptTonight = { ids: result.queue.map((s) => s.id), mood, help, lang, savedAt: new Date().toISOString().slice(0, 10) };
    saveLocal(TONIGHT_KEY, k);
    setKept(k);
    setJustKept(true);
  };
  // Let a kept night go: forget it on this device (saveLocal removes the key and never throws).
  const letGo = () => {
    saveLocal(TONIGHT_KEY, null);
    setKept(null);
    setJustKept(false);
  };

  const option =
    "w-full cursor-pointer rounded-2xl border px-5 py-4 text-left transition-colors duration-300 hover:border-amber/50 hover:bg-amber-soft";

  return (
    <div className="mx-auto max-w-3xl">
      {/* back arrow + three progress dots */}
      <div className="mb-8 flex h-10 items-center gap-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            aria-label="Back"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:text-paper"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
        ) : (
          <span className="w-10" aria-hidden />
        )}
        <div className="flex items-center gap-2" role="img" aria-label={step < 3 ? `Question ${step + 1} of 3` : "All three answered"}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`h-2 rounded-full transition-all duration-500 ${i < step || step === 3 ? "w-2 bg-amber/70" : i === step ? "w-6 bg-amber" : "w-2 bg-line"}`} />
          ))}
        </div>
      </div>

      {step === 0 && keptSongs.length > 0 && (
        <div className="card mb-10 flex animate-fade-in flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0">
            <p className="eyebrow">Your kept night</p>
            <p className="mt-2 truncate font-serif text-lg text-paper">{keptSongs.map((s) => s.title).slice(0, 3).join(" · ")}…</p>
            <p className="mt-1 text-sm text-muted">{keptSongs.length} songs, saved on this device</p>
          </div>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => playAll(keptSongs)} className="btn-jazz !py-2 !pl-2">
              <Vinyl className="h-8 w-8" /> Play
            </button>
            <button type="button" onClick={letGo} className="btn-ghost !py-2">
              Let it go
            </button>
          </div>
        </div>
      )}

      {step < 3 && (
        <h2 key={step} className="animate-fade-in font-serif text-3xl text-paper sm:text-4xl" aria-live="polite">
          {QUESTIONS[step]}
        </h2>
      )}

      {step === 0 && (
        <>
          <div className="mt-8 grid animate-fade-in gap-3 sm:grid-cols-2">
            {MOODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMoodAnswer(m.id);
                  setStep(1);
                }}
                className={`${option} ${mood === m.id ? "border-amber/60 bg-amber-soft" : "border-line"}`}
              >
                <span className="block font-serif text-xl text-paper">{m.label}</span>
                <span className="mt-1 block text-sm text-muted">{m.hint}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <div className="mt-8 grid animate-fade-in gap-3">
          {HELP_OPTIONS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                setHelp(h.id);
                setStep(2);
              }}
              className={`${option} py-6 font-serif text-2xl text-paper ${help === h.id ? "border-amber/60 bg-amber-soft" : "border-line"}`}
            >
              {h.label}
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="mt-8 grid animate-fade-in gap-3 sm:grid-cols-3">
          {LANG_OPTIONS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => finish(l.id)}
              className={`${option} py-6 text-center font-serif text-2xl text-paper ${lang === l.id ? "border-amber/60 bg-amber-soft" : "border-line"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      )}

      {step === 3 && result && (
        <div className="animate-fade-in">
          <h2 className="font-serif text-4xl text-paper sm:text-5xl">For tonight</h2>
          {help === "lighter" && <p className="mt-3 font-serif text-lg text-muted italic">Starts where you are, ends somewhere softer.</p>}
          {help === "sleep" && (
            <p className="mt-3 font-serif text-lg text-muted italic">Press play and the music will fade out on its own after 30 minutes. The cat will keep watch.</p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={play} className="btn-jazz group">
              <Vinyl className="h-9 w-9 transition-transform duration-700 group-hover:rotate-[200deg]" />
              Play
            </button>
            <span className="text-sm text-faint">{result.queue.length} songs, one after another</span>
          </div>

          <ol className="card mt-6 divide-y divide-line/50 p-2">
            {result.queue.map((s, i) => (
              <SongRow key={s.id} song={s} queue={result.queue} n={i + 1} />
            ))}
          </ol>

          {result.line && (
            <div className="mt-12">
              <p className="eyebrow mb-4">A line for tonight</p>
              <DialogueCard d={result.line} />
            </div>
          )}
          {result.extra && (
            <div className="mt-12">
              <p className="eyebrow mb-4">{"movie" in result.extra ? "Something to watch" : "Something to read"}</p>
              <div className="max-w-md">{"movie" in result.extra ? <MovieCard m={result.extra.movie} /> : <ArticleTile a={result.extra.article} />}</div>
            </div>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setRound((r) => r + 1);
                setJustKept(false);
              }}
              className="btn-ghost"
            >
              Pick again
            </button>
            <button type="button" onClick={justKept ? letGo : keep} className="btn-ghost" aria-pressed={justKept}>
              {justKept ? "Kept for you" : "Keep this one"}
            </button>
            <p className="text-sm text-faint" aria-live="polite">
              {justKept && (
                <>
                  It will be waiting here next time, on this device.{" "}
                  <button type="button" onClick={letGo} className="cursor-pointer text-muted underline decoration-line underline-offset-4 hover:text-paper">
                    Let it go
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
