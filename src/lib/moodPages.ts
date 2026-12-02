/**
 * The /mood/<id>/ pages: a few of the best things for one mood, chosen at build time.
 */
import type { Article, Dialogue, MoodId, MoodPicks, Movie, Song } from "./types";
import { MOODS } from "./moods";

export const moodOf = (id: string) => MOODS.find((m) => m.id === id);

/** How each mood reads after "Songs, lines and films for". */
export const MOOD_PHRASES: Record<MoodId, string> = {
  sukoon: "finding a little sukoon",
  "3am-blues": "the 3 AM blues",
  "quiet-ache": "a quiet ache",
  "betrayal-anger": "betrayal and anger",
  "letting-go": "letting go",
  nostalgia: "nostalgia",
  lonely: "lonely nights",
  grief: "grief",
  "burnt-out": "when you're burnt out",
  homesick: "homesick nights",
};
export const moodPhrase = (id: MoodId) => MOOD_PHRASES[id];

export function picksFor(
  mood: MoodId,
  data: { songs: Song[]; picks: MoodPicks; dialogues: Dialogue[]; movies: Movie[]; articles: Article[] },
) {
  const withMood = <T extends { moods: MoodId[] }>(list: T[]) => list.filter((x) => x.moods.includes(mood));
  // Songs: the hand-picked five Hindi and five English first, then other songs that play here.
  const byId = new Map(data.songs.map((s) => [s.id, s]));
  const hand = [...(data.picks[mood]?.hindi ?? []), ...(data.picks[mood]?.english ?? [])]
    .map((id) => byId.get(id))
    .filter((s): s is Song => !!s);
  const rest = withMood(data.songs).filter((s) => !hand.includes(s) && s.youtubeId);
  const songs = [...hand, ...rest.filter((s) => s.featured), ...rest.filter((s) => !s.featured && s.embedOk), ...rest.filter((s) => !s.featured && !s.embedOk)].slice(0, 10);
  const lines = withMood(data.dialogues);
  const dialogues = [...lines.filter((d) => d.spotlight), ...lines.filter((d) => !d.spotlight)].slice(0, 5);
  const films = withMood(data.movies);
  const movies = [...films.filter((m) => m.trailerYoutubeId), ...films.filter((m) => !m.trailerYoutubeId)].slice(0, 5);
  const arts = withMood(data.articles);
  const articles = [...arts.filter((a) => a.trending), ...arts.filter((a) => !a.trending)].slice(0, 3);
  return { songs, dialogues, movies, articles };
}
