import type { Mood, MoodId } from "./types";

export const MOODS: Mood[] = [
  { id: "sukoon", label: "Sukoon", hint: "A little peace. Breathe out, slow down, stay a while." },
  { id: "3am-blues", label: "3 AM Blues", hint: "Can't sleep, can't stop thinking." },
  { id: "quiet-ache", label: "Quiet Ache", hint: "Nothing dramatic. Just heavy." },
  { id: "betrayal-anger", label: "Betrayal & Anger", hint: "It wasn't fair, and you're allowed to say so." },
  { id: "letting-go", label: "Letting Go", hint: "Loosening the grip, slowly." },
  { id: "nostalgia", label: "Nostalgia", hint: "Old songs, old streets, old you." },
  { id: "lonely", label: "Lonely", hint: "Surrounded by people, or by no one. Either way, far away." },
  { id: "grief", label: "Grief", hint: "Missing someone who isn't coming back." },
  { id: "burnt-out", label: "Burnt Out", hint: "Running on empty. Rest is allowed here." },
  { id: "homesick", label: "Homesick", hint: "Far from home, or from the person who felt like it." },
];

export const moodLabel = (id: MoodId): string =>
  MOODS.find((m) => m.id === id)?.label ?? id;
