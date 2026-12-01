/**
 * Data access layer.
 *
 * Today: reads typed JSON from /data at build time and validates it, so a bad
 * pull request fails the build instead of breaking the live site.
 * Later: swap these functions for Supabase queries; pages won't need to change.
 */
import songsJson from "@data/hindi-songs.json";
import dialoguesJson from "@data/dialogues.json";
import moviesJson from "@data/movies.json";
import articlesJson from "@data/articles.json";
import memesJson from "@data/memes.json";
import whispersJson from "@data/whispers.json";
import shelfJson from "@data/shelf.json";
import moodPicksJson from "@data/mood-picks.json";

import {
  ARTICLE_CATEGORIES,
  DIALOGUE_LANGUAGES,
  DIALOGUE_SOURCES,
  MOOD_IDS,
  SHELF_KINDS,
  type Article,
  type Dialogue,
  type Meme,
  type Movie,
  type Song,
  type Whisper,
  type ShelfItem,
  type MoodId,
  type MoodPicks,
} from "./types";

function fail(file: string, id: string, msg: string): never {
  throw new Error(`[data/${file}] entry "${id}": ${msg}`);
}

function checkCommon(file: string, rows: { id?: string; slug?: string; moods: string[] }[]) {
  const seen = new Set<string>();
  for (const r of rows) {
    const id = r.id ?? r.slug ?? "?";
    if (seen.has(id)) fail(file, id, "duplicate id");
    seen.add(id);
    if (!Array.isArray(r.moods) || r.moods.length === 0) fail(file, id, "needs at least one mood");
    for (const m of r.moods) {
      if (!(MOOD_IDS as readonly string[]).includes(m))
        fail(file, id, `unknown mood "${m}". Use one of: ${MOOD_IDS.join(", ")}`);
    }
  }
}

function checkYoutube(file: string, id: string, yt?: string) {
  if (yt !== undefined && !/^[A-Za-z0-9_-]{11}$/.test(yt)) fail(file, id, `bad YouTube id "${yt}"`);
}

const songs = songsJson as Song[];
checkCommon("hindi-songs.json", songs);
songs.forEach((s) => {
  checkYoutube("hindi-songs.json", s.id, s.youtubeId);
  // Optional. Must be just the 22-character track id from open.spotify.com/track/<id>, not the whole link.
  if (s.spotifyId !== undefined && (typeof s.spotifyId !== "string" || !/^[A-Za-z0-9]{22}$/.test(s.spotifyId)))
    fail(
      "hindi-songs.json",
      s.id,
      `bad spotifyId "${String(s.spotifyId)}". Use the 22-character track id from open.spotify.com/track/<id> (no link, no "?si=" part), or leave the field out.`,
    );
});

const dialogues = dialoguesJson as Dialogue[];
checkCommon("dialogues.json", dialogues);
dialogues.forEach((d) => {
  checkYoutube("dialogues.json", d.id, d.sceneYoutubeId);
  checkYoutube("dialogues.json", d.id, d.thumbYoutubeId);
  if (!(DIALOGUE_LANGUAGES as readonly string[]).includes(d.language))
    fail("dialogues.json", d.id, `language must be ${DIALOGUE_LANGUAGES.join(" or ")}`);
  if (!(DIALOGUE_SOURCES as readonly string[]).includes(d.source))
    fail("dialogues.json", d.id, `source must be ${DIALOGUE_SOURCES.join(", ")}`);
});

const movies = moviesJson as Movie[];
checkCommon("movies.json", movies);
movies.forEach((m) => checkYoutube("movies.json", m.id, m.trailerYoutubeId));

const articles = (articlesJson as Article[])
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date));
checkCommon("articles.json", articles);
articles.forEach((a) => {
  checkYoutube("articles.json", a.slug, a.videoYoutubeId);
  if (!(ARTICLE_CATEGORIES as readonly string[]).includes(a.category))
    fail("articles.json", a.slug, `category must be ${ARTICLE_CATEGORIES.join(" or ")}`);
});

const memes = memesJson as Meme[];
checkCommon("memes.json", memes);

const whispers = (whispersJson as Whisper[]).slice().sort((a, b) => b.date.localeCompare(a.date));
checkCommon("whispers.json", whispers);
whispers.forEach((w) => {
  if (w.text.length > 180) fail("whispers.json", w.id, "keep whispers to 180 characters");
});

const shelf = shelfJson as ShelfItem[];
checkCommon("shelf.json", shelf);
shelf.forEach((b) => {
  if (!(SHELF_KINDS as readonly string[]).includes(b.kind)) fail("shelf.json", b.id, `kind must be ${SHELF_KINDS.join(", ")}`);
  if (b.lang !== "hindi" && b.lang !== "english") fail("shelf.json", b.id, "lang must be hindi or english");
});

const moodPicks = moodPicksJson as MoodPicks;
const songById = new Map(songs.map((x) => [x.id, x]));
(Object.keys(moodPicks) as MoodId[]).forEach((m) => {
  if (!(MOOD_IDS as readonly string[]).includes(m)) fail("mood-picks.json", m, "unknown mood");
  [...moodPicks[m].hindi, ...moodPicks[m].english].forEach((id) => {
    const s = songById.get(id);
    if (!s) fail("mood-picks.json", m, `unknown song "${id}"`);
    if (!s.moods.includes(m)) fail("mood-picks.json", m, `song "${id}" isn't tagged with this mood`);
  });
});

export const getSongs = (): Song[] => songs;
export const getMoodPicks = (): MoodPicks => moodPicks;
export const getShelf = (): ShelfItem[] => shelf;
export const getDialogues = (): Dialogue[] => dialogues;
export const getMovies = (): Movie[] => movies;
export const getArticles = (): Article[] => articles;
export const getArticle = (slug: string): Article | undefined =>
  articles.find((a) => a.slug === slug);
export const getMemes = (): Meme[] => memes;
export const getWhispers = (): Whisper[] => whispers;

export const CATEGORY_LABELS: Record<Article["category"], { label: string; blurb: string }> = {
  "even-they-break": {
    label: "Even They Break",
    blurb: "Public breakups, told with the empathy tabloids skip. Heartbreak spares no one.",
  },
  "voices-interviews": {
    label: "Voices & Interviews",
    blurb: "Actors, athletes and founders talking candidly about the low parts.",
  },
};
