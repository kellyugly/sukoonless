/**
 * Plain-language song search. "sad pakistani", "rain", "lofi to sleep" or "arijit" all work:
 * words that describe a feeling, a language or a kind of music become filters, and anything
 * else is matched against titles, singers and albums.
 */
import type { MoodId, Song } from "./types";
import { foldText, looseMatch } from "./search";

const MOOD_WORDS: Record<string, MoodId[]> = {
  sad: ["quiet-ache", "grief"], cry: ["grief", "quiet-ache"], crying: ["grief", "quiet-ache"], hurt: ["quiet-ache"], heartbreak: ["quiet-ache", "letting-go"],
  lonely: ["lonely"], alone: ["lonely"],
  sleep: ["3am-blues", "sukoon"], sleepy: ["3am-blues", "sukoon"], night: ["3am-blues"], insomnia: ["3am-blues"], midnight: ["3am-blues"],
  calm: ["sukoon"], peace: ["sukoon"], peaceful: ["sukoon"], relax: ["sukoon"], relaxing: ["sukoon"], chill: ["sukoon"], sukoon: ["sukoon"], soothing: ["sukoon"],
  angry: ["betrayal-anger"], anger: ["betrayal-anger"], betrayal: ["betrayal-anger"], cheated: ["betrayal-anger"],
  breakup: ["letting-go", "quiet-ache"], moveon: ["letting-go"],
  nostalgic: ["nostalgia"], nostalgia: ["nostalgia"], memories: ["nostalgia"],
  homesick: ["homesick"],
  tired: ["burnt-out"], stress: ["burnt-out"], stressed: ["burnt-out"], study: ["burnt-out", "sukoon"], work: ["burnt-out", "sukoon"], focus: ["burnt-out", "sukoon"],
  grief: ["grief"], loss: ["grief"],
};

const KIND_WORDS: Record<string, (s: Song) => boolean> = {
  hindi: (s) => s.lang === "hindi",
  english: (s) => s.lang === "english",
  instrumental: (s) => s.lang === "instrumental",
  norush: (s) => s.vibe === "no-rush",
  goodday: (s) => s.vibe === "good-day",
  unwind: (s) => s.vibe === "unwind",
  solitude: (s) => s.vibe === "solitude",
  settlingdown: (s) => s.vibe === "settling-down",
  coke: (s) => s.genre === "coke" || !!s.cokeStyle,
  pakistani: (s) => s.cokeStyle === "pakistani",
  bollywood: (s) => s.genre === "film" || s.cokeStyle === "bollywood",
  film: (s) => s.genre === "film",
  ghazal: (s) => s.genre === "ghazal",
  ghazals: (s) => s.genre === "ghazal",
  jazz: (s) => s.genre === "jazz" || s.genre === "catjazz",
  blues: (s) => s.genre === "blues",
  indie: (s) => s.genre === "indie",
  pop: (s) => s.genre === "pop",
  rock: (s) => s.genre === "rock",
  old: (s) => s.year < 1990,
  new: (s) => s.year >= 2020,
  lofi: (s) => s.ambientStyle === "lofi" || s.ambientStyle === "desi",
  ambient: (s) => s.genre === "ambient",
  piano: (s) => s.ambientStyle === "piano",
  rain: (s) => s.ambientStyle === "rain",
  nature: (s) => s.ambientStyle === "rain",
  flute: (s) => s.ambientStyle === "indian",
  sitar: (s) => s.ambientStyle === "indian",
};

const FILLER = new Set(["song", "songs", "music", "play", "some", "me", "the", "a", "an", "for", "to", "of", "and", "i", "want", "something", "mix", "studio", "feeling"]);

export function smartSearch(songs: Song[], query: string): Song[] {
  const plain = query
    .toLowerCase()
    .replace(/lo[\s-]?fi/g, "lofi")
    .replace(/move on/g, "moveon")
    .replace(/no[\s-]?rush/g, "norush")
    .replace(/good[\s-]?day/g, "goodday")
    .replace(/settl(e|ing)[\s-]?(down|in)/g, "settlingdown")
    .replace(/(no|without)[\s-]?(voice|vocals?|words|lyrics|singing)|voiceless/g, "instrumental")
    .trim();
  // Folded for matching names (it respells words, so meanings are looked up on the plain words).
  const raw = foldText(plain);
  if (!raw) return [];
  const hay = (s: Song) => foldText(`${s.title} ${s.artist} ${s.album} ${s.year}`);

  // 1. Names first: the whole query found in a title, singer or album. Titles that start with it lead.
  const named = songs
    .filter((s) => looseMatch(hay(s), raw))
    .sort((a, b) => Number(foldText(b.title).startsWith(raw)) - Number(foldText(a.title).startsWith(raw)));

  // 2. Then what the words mean.
  const moods: MoodId[][] = [];
  const kinds: ((s: Song) => boolean)[] = [];
  const rest: string[] = [];
  for (const w of plain.split(/[^a-z0-9]+/).filter(Boolean)) {
    if (Object.hasOwn(MOOD_WORDS, w)) moods.push(MOOD_WORDS[w]);
    else if (Object.hasOwn(KIND_WORDS, w)) kinds.push(KIND_WORDS[w]);
    else if (!FILLER.has(w)) rest.push(foldText(w));
  }
  if (!moods.length && !kinds.length) return named;
  const meant = songs.filter(
    (s) => kinds.every((k) => k(s)) && moods.every((m) => m.some((x) => s.moods.includes(x))) && rest.every((w) => looseMatch(hay(s), w)),
  );
  const seen = new Set(named.map((s) => s.id));
  return [...named, ...meant.filter((s) => !seen.has(s.id))];
}
