/**
 * "Tonight": three answers in, one small mix out.
 * Only existing data is used, and no song appears twice in a queue.
 */
import type { Article, Dialogue, MoodId, Movie, Song } from "./types";
import type { Lang } from "./i18n";
import { shuffle } from "./media";

export type Help = "full" | "lighter" | "sleep";

export const HELP_OPTIONS: { id: Help; label: string }[] = [
  { id: "full", label: "To feel it fully" },
  { id: "lighter", label: "To feel a little lighter" },
  { id: "sleep", label: "Help me sleep" },
];

export const LANG_OPTIONS: { id: Lang; label: string }[] = [
  { id: "hi", label: "Hindi" },
  { id: "en", label: "English" },
  { id: "both", label: "Both" },
];

const inLang = (s: Song, lang: Lang) => lang === "both" || s.lang === "instrumental" || (lang === "hi" ? s.lang === "hindi" : s.lang === "english");
const playable = (s: Song) => !!s.youtubeId;

/** Shuffled songs for one mood: chosen language first, then any language, songs that play here first. */
function poolFor(songs: Song[], mood: MoodId, lang: Lang, rnd: () => number) {
  const withMood = songs.filter((s) => playable(s) && s.moods.includes(mood));
  const sorted = (list: Song[]) => {
    const sh = shuffle(list, rnd);
    return [...sh.filter((s) => s.embedOk), ...sh.filter((s) => !s.embedOk)];
  };
  return [...sorted(withMood.filter((s) => inLang(s, lang))), ...sorted(withMood.filter((s) => !inLang(s, lang)))];
}

/** Take n songs from the pool that aren't already in the queue. */
function take(pool: Song[], n: number, used: Set<string>) {
  const out: Song[] = [];
  for (const s of pool) {
    if (out.length >= n) break;
    if (used.has(s.id)) continue;
    used.add(s.id);
    out.push(s);
  }
  return out;
}

export function pickQueue(songs: Song[], mood: MoodId, help: Help, lang: Lang, rnd: () => number = Math.random): Song[] {
  const used = new Set<string>();
  const pool = (m: MoodId) => poolFor(songs, m, lang, rnd);
  let q: Song[];
  if (help === "full") {
    q = take(pool(mood), 6, used);
  } else if (help === "lighter") {
    q = [...take(pool(mood), 3, used), ...take(pool("letting-go"), 2, used), ...take(pool("sukoon"), 1, used)];
  } else {
    // Sukoon and Quiet Ache, taking turns.
    const a = pool("sukoon");
    const b = pool("quiet-ache");
    q = [];
    for (let i = 0; q.length < 6 && (i < a.length || i < b.length); i++) {
      q.push(...take(a.slice(i, i + 1), 1, used), ...take(b.slice(i, i + 1), 1, used));
    }
    q = q.slice(0, 6);
  }
  // Never come back short: top up gently from Sukoon.
  if (q.length < 6) q.push(...take(pool("sukoon"), 6 - q.length, used));
  return q.slice(0, 6);
}

const inLangItem = (language: string, lang: Lang) => lang === "both" || (lang === "hi" ? language === "Hindi" : language !== "Hindi");

export function pickLine(dialogues: Dialogue[], mood: MoodId, lang: Lang, rnd: () => number = Math.random): Dialogue | null {
  const withMood = dialogues.filter((d) => d.moods.includes(mood));
  const pick = withMood.filter((d) => inLangItem(d.language, lang));
  return shuffle(pick.length ? pick : withMood, rnd)[0] ?? null;
}

/** One film or one read for the mood (about two films for every read). */
export function pickWatchOrRead(
  movies: Movie[],
  articles: Article[],
  mood: MoodId,
  lang: Lang,
  rnd: () => number = Math.random,
): { movie: Movie } | { article: Article } | null {
  const films = movies.filter((m) => m.moods.includes(mood));
  const filmsInLang = films.filter((m) => inLangItem(m.language, lang));
  const reads = articles.filter((a) => a.moods.includes(mood));
  const movie = shuffle(filmsInLang.length ? filmsInLang : films, rnd)[0];
  const article = shuffle(reads, rnd)[0];
  if (movie && (!article || rnd() < 0.67)) return { movie };
  if (article) return { article };
  return null;
}

export const TONIGHT_KEY = "sukoonless.tonight";
export interface KeptTonight {
  ids: string[];
  mood: MoodId;
  help: Help;
  lang: Lang;
  savedAt: string;
}
