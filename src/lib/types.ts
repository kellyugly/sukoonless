/**
 * Content model for Sukoonless.
 *
 * Every JSON file in /data maps to one of these interfaces. Each field name
 * mirrors a future database column, so moving to Supabase / PostgreSQL later
 * is a straight table-per-file import (arrays become text[] columns).
 */

export const MOOD_IDS = [
  "sukoon",
  "3am-blues",
  "quiet-ache",
  "betrayal-anger",
  "letting-go",
  "nostalgia",
  "lonely",
  "grief",
  "burnt-out",
  "homesick",
] as const;

export type MoodId = (typeof MOOD_IDS)[number];

export interface Mood {
  id: MoodId;
  label: string;
  hint: string;
}

export const JAZZ_STYLES = ["vocal", "soul", "cool", "bossa", "catjazz", "chill"] as const;
export type JazzStyle = (typeof JAZZ_STYLES)[number];

export const AMBIENT_STYLES = ["lofi", "desi", "piano", "space", "rain", "indian"] as const;
export type AmbientStyle = (typeof AMBIENT_STYLES)[number];

/** Moods for music without a voice. */
export const VIBES = [
  { id: "no-rush", label: "No rush", line: "Slow, roomy jazz and keys. Take all the time you like." },
  { id: "good-day", label: "Good day", line: "Light, bright swing and bossa to start well." },
  { id: "unwind", label: "Unwind", line: "Warm beats and mellow horns for after work." },
  { id: "solitude", label: "Solitude", line: "Quiet piano for being alone, kindly." },
  { id: "settling-down", label: "Settling down", line: "Rain, soft jazz and ambient for the end of the day." },
] as const;
export type Vibe = (typeof VIBES)[number]["id"];

export const COKE_STYLES = ["hindi", "bollywood", "pakistani"] as const;
export type CokeStyle = (typeof COKE_STYLES)[number];

/** data/hindi-songs.json */
export interface Song {
  id: string;
  title: string;
  /** hindi = Hindi/Hindustani vocals, english = English vocals, instrumental = no lyrics (jazz, mixes). */
  lang?: "hindi" | "english" | "instrumental";
  /** Shelf on the music page. */
  genre?: "film" | "classic" | "ghazal" | "indie" | "coke" | "pop" | "rock" | "blues" | "jazz" | "catjazz" | "ambient";
  /** For Coke Studio songs: YouTube views when it was last checked (Dec 2026). Used to rank the top sessions. */
  views?: number;
  /** For Coke Studio songs: which tradition the session belongs to. */
  cokeStyle?: CokeStyle;
  /** For instrumentals (no voice): which of the five moods it suits. */
  vibe?: Vibe;
  /** For ambient: lo-fi beats, Hindi lo-fi, piano and strings, slow ambient, rain and nature, Indian instrumental. */
  ambientStyle?: AmbientStyle;
  /** For jazz: vocal, soul jazz, cool & modal instrumentals, bossa nova, a cat-jazz night mix, or chilled instrumental jazz. */
  jazzStyle?: JazzStyle;
  /** Length in seconds, set for music without a voice so long mixes can be told from short tracks. */
  secs?: number;
  artist: string;
  /** Film or album name. Use "Single (Indie)" for non-film releases. */
  album: string;
  year: number;
  moods: MoodId[];
  /** One or two honest sentences. No hype. */
  whyItHits: string;
  /** Official upload ID (11 chars) from the label or artist channel. */
  youtubeId?: string;
  /**
   * Optional Spotify track ID: the 22 characters after open.spotify.com/track/.
   * When set, the Spotify button opens that track; when missing, it opens a Spotify search.
   */
  spotifyId?: string;
  /**
   * true when this upload was checked to play inside other websites, even
   * from a local preview. Some labels only allow playback on YouTube itself or
   * on public domains; those still get a card and an "Open on YouTube" link.
   */
  embedOk?: boolean;
  featured?: boolean;
}

export const DIALOGUE_LANGUAGES = ["Hindi", "English"] as const;
export type DialogueLanguage = (typeof DIALOGUE_LANGUAGES)[number];

export const DIALOGUE_SOURCES = ["Bollywood", "Hollywood", "OTT Series"] as const;
export type DialogueSource = (typeof DIALOGUE_SOURCES)[number];

/** data/dialogues.json */
export interface Dialogue {
  id: string;
  quote: string;
  /** English translation for non-English lines. */
  translation?: string;
  character: string;
  title: string;
  year: number;
  language: DialogueLanguage;
  source: DialogueSource;
  moods: MoodId[];
  /** Official clip of the scene, if one exists. */
  sceneYoutubeId?: string;
  /** Official scene/trailer upload whose thumbnail illustrates the card. */
  thumbYoutubeId?: string;
  spotlight?: boolean;
}

/** data/movies.json */
export interface Movie {
  id: string;
  title: string;
  year: number;
  format: "Film" | "Series";
  language: string;
  origin: "Bollywood" | "Indian Cinema" | "Hollywood" | "Indian OTT" | "International" | "International OTT";
  moods: MoodId[];
  /** Spoiler-free, honest, two sentences max. */
  summary: string;
  /** Platforms at time of curation. Availability varies by country. */
  whereToWatch: string[];
  trailerYoutubeId?: string;
}

export const ARTICLE_CATEGORIES = ["even-they-break", "voices-interviews"] as const;
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export interface SourceRef {
  label: string;
  url?: string;
}

/** data/articles.json */
export interface Article {
  slug: string;
  title: string;
  dek: string;
  category: ArticleCategory;
  /** Person the piece is about. */
  subject: string;
  author: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  readMinutes: number;
  moods: MoodId[];
  /** Paragraphs, plain text. */
  body: string[];
  sources?: SourceRef[];
  trending?: boolean;
  /** india = story about Indian public figures (shown first in Hindi mode). */
  region?: "india" | "global";
  /** Related official video (song, trailer, talk). Its thumbnail is the cover. */
  videoYoutubeId?: string;
  videoLabel?: string;
}

/** data/mood-picks.json — hand-picked, verified song ids per mood (five Hindi/indie, five English), shown as rows on /music. */
export type MoodPicks = Record<MoodId, { hindi: string[]; english: string[] }>;

/** data/whispers.json — approved anonymous lines for the whispers wall. */
export interface Whisper {
  id: string;
  /** One line, no names, no contact details. Max 180 characters. */
  text: string;
  moods: MoodId[];
  /** Date approved, YYYY-MM-DD. */
  date: string;
  /** true = written by the Sukoonless team to start the wall. */
  seed?: boolean;
  /** true = sent by a visitor and approved in the whispers Google Sheet (never set in whispers.json). */
  visitor?: boolean;
}

export const SHELF_KINDS = ["book", "poetry", "essay", "podcast"] as const;
export type ShelfKind = (typeof SHELF_KINDS)[number];

/** data/shelf.json — books, poetry, essays and podcasts, sorted by mood. */
export interface ShelfItem {
  id: string;
  kind: ShelfKind;
  title: string;
  /** Author, poet, or podcast host(s). */
  by: string;
  year: number;
  /** Language it is read or heard in. */
  lang: "hindi" | "english";
  moods: MoodId[];
  /** One or two honest sentences, in our own words. */
  note: string;
}

/** data/memes.json — text-only, original, kind. */
export interface Meme {
  id: string;
  setup: string;
  punchline: string;
  moods: MoodId[];
}

/** "4 min" for a track, "2 h mix" or "45 min mix" for a long one. Empty when the length is not known. */
export function lengthLabel(secs?: number): string {
  if (!secs) return "";
  const m = Math.round(secs / 60);
  if (secs < 20 * 60) return `${Math.max(1, m)} min`;
  if (m < 90) return `${m} min mix`;
  const h = Math.round((secs / 3600) * 2) / 2;
  return `${h} h mix`;
}

/** Anything over twenty minutes counts as a long mix. */
export const isLongMix = (s: { secs?: number }) => (s.secs ?? 0) >= 20 * 60;
