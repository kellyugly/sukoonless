/** The music library: a few collections, each with one row of sub-lists. */
import { VIBES, type Song } from "./types";

export interface Sub {
  id: string;
  label: string;
  match: (s: Song) => boolean;
}

export interface Collection {
  id: string;
  label: string;
  line: string;
  tone: string;
  match: (s: Song) => boolean;
  subs: Sub[];
}

export const COLLECTIONS: Collection[] = [
  {
    id: "hindi",
    label: "Hindi & Bollywood",
    line: "Film songs, old gold, ghazals and indie.",
    tone: "from-amber/25",
    match: (s) => ["film", "classic", "ghazal"].includes(s.genre ?? "") || (s.genre === "indie" && s.lang === "hindi") || s.ambientStyle === "desi",
    subs: [
      { id: "film", label: "Bollywood", match: (s) => s.genre === "film" },
      { id: "classic", label: "Old gold", match: (s) => s.genre === "classic" },
      { id: "ghazal", label: "Ghazals", match: (s) => s.genre === "ghazal" },
      { id: "indie", label: "Indie", match: (s) => s.genre === "indie" },
      { id: "lofi", label: "Hindi lo-fi", match: (s) => s.ambientStyle === "desi" },
    ],
  },
  {
    id: "coke",
    label: "Coke Studio",
    line: "Sessions from India and Pakistan.",
    tone: "from-amber/40",
    match: (s) => s.genre === "coke" || !!s.cokeStyle,
    subs: [
      { id: "hindi", label: "Hindi", match: (s) => s.cokeStyle === "hindi" },
      { id: "bollywood", label: "Bollywood", match: (s) => s.cokeStyle === "bollywood" },
      { id: "pakistani", label: "Pakistani", match: (s) => s.cokeStyle === "pakistani" },
    ],
  },
  {
    id: "instrumental",
    label: "Instrumental",
    line: "No voice: lo-fi, piano, jazz, ragas, rain.",
    tone: "from-dusk/35",
    match: (s) => s.lang === "instrumental",
    subs: VIBES.map((v) => ({ id: v.id, label: v.label, match: (s: Song) => s.vibe === v.id })),
  },
  {
    id: "jazz",
    label: "Jazz & blues",
    line: "Voices, horns and late-night mixes.",
    tone: "from-dusk/20",
    match: (s) => ["jazz", "catjazz", "blues"].includes(s.genre ?? ""),
    subs: [
      { id: "vocal", label: "Vocal jazz", match: (s) => s.jazzStyle === "vocal" },
      { id: "soul", label: "Soul jazz", match: (s) => s.genre === "jazz" && s.jazzStyle === "soul" },
      { id: "cool", label: "Cool & modal", match: (s) => s.genre === "jazz" && s.jazzStyle === "cool" },
      { id: "bossa", label: "Bossa nova", match: (s) => s.jazzStyle === "bossa" },
      { id: "catjazz", label: "Cat jazz mixes", match: (s) => s.genre === "catjazz" },
      { id: "blues", label: "Blues", match: (s) => s.genre === "blues" },
    ],
  },
  {
    id: "english",
    label: "English",
    line: "Pop, rock and indie for the small hours.",
    tone: "from-paper/15",
    match: (s) => s.lang === "english" && ["pop", "rock", "indie"].includes(s.genre ?? ""),
    subs: [
      { id: "pop", label: "Pop", match: (s) => s.genre === "pop" },
      { id: "rock", label: "Rock", match: (s) => s.genre === "rock" },
      { id: "indie", label: "Indie", match: (s) => s.genre === "indie" },
    ],
  },
];

/** Older links (?shelf=film, ?shelf=ambient …) still land in the right place. */
export const OLD_SHELVES: Record<string, [string, string?]> = {
  film: ["hindi", "film"],
  classic: ["hindi", "classic"],
  ghazal: ["hindi", "ghazal"],
  indie: ["hindi", "indie"],
  ambient: ["instrumental"],
  catjazz: ["jazz", "catjazz"],
  blues: ["jazz", "blues"],
  pop: ["english", "pop"],
};
