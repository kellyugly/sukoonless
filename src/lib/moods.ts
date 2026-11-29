import type { Mood, MoodId } from "./types";

export const MOODS: Mood[] = [
  { id: "3am-blues", label: "3 AM Blues", hint: "Can't sleep, can't stop thinking." },
  { id: "quiet-ache", label: "Quiet Ache", hint: "Nothing dramatic. Just heavy." },
  { id: "betrayal-anger", label: "Betrayal & Anger", hint: "It wasn't fair, and you're allowed to say so." },
  { id: "letting-go", label: "Letting Go", hint: "Loosening the grip, slowly." },
  { id: "nostalgia", label: "Nostalgia", hint: "Old songs, old streets, old you." },
];

export const moodLabel = (id: MoodId): string =>
  MOODS.find((m) => m.id === id)?.label ?? id;
