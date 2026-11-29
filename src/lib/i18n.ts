/** Content filter: "hi" = Hindi/Hindustani content, "en" = English content, "both" = everything. The interface stays in English. */
export type Lang = "both" | "hi" | "en";

const S = {
  tagline: "No noise. Just the blues, the stories, and a place to sit with it.",
  "nav.music": "Music",
  "nav.dialogues": "Dialogues",
  "nav.watch": "Watch",
  "nav.reads": "Reads",
  "nav.lighter": "Lighter",
  "nav.whispers": "Whispers",
  "nav.shelf": "Books & pods",
  "nav.nocontact": "No contact",
  "hero.eyebrow": "A late-night refuge for anyone who has lost their sukoon · no login",
  "hero.random": "Play a Random Hindi Track",
  "hero.randomAny": "Play something for tonight",
  "hero.browse": "Browse all music",
  "hero.next": "Next line →",
  "mood.ask": "How does tonight feel?",
  "mood.all": "All moods",
  "mood.hint": "Pick a mood and everything here follows it, on every page.",
  "sec.songs": "Songs that sit with you",
  "sec.songsEyebrow": "Featured tracks",
  "sec.spot": "One line, held a little longer",
  "sec.spotEyebrow": "Spotlight dialogue",
  "sec.reads": "Read & reflect",
  "sec.readsEyebrow": "Trending reads",
  "sec.allMusic": "All music",
  "sec.vault": "The vault",
  "sec.allReads": "All reads",
  "feed.eyebrow": "The late night feed",
  "feed.title": "Keep scrolling. It doesn't end.",
  "card.why": "Why it hits",
  "card.play": "Play here",
  "card.playing": "Playing",
  "card.copy": "Copy quote",
  "card.copied": "Copied ✓",
  "card.share": "Share",
  "card.scene": "▸ Watch scene",
  "card.trailer": "▸ Watch trailer",
  "card.hide": "Hide video",
  "card.stream": "Stream",
  "card.where": "Where in my country ↗",
  "more.paw": "Paw for more",
  "more.left": "left",
  "more.done": "That's the whole shelf — for now.",
  "music.playAll": "Play all",
  "music.shuffle": "Shuffle",
  "music.search": "Search song, singer, film…",
  "music.playShelf": "Play shelf",
  "music.everything": "Everything, one long list",
  "empty.text": "Nothing here for this mood yet.",
  "night.on": "3 AM mode on",
  "night.off": "3 AM mode",
  "lang.label": "Language",
  "player.now": "Now spinning",
  "player.loading": "Dropping the needle…",
  "player.paused": "Paused",
} as const;

export type StrKey = keyof typeof S;

export function t(key: StrKey, lang: Lang): string {
  const v = S[key];
  void lang;
  return v;
}

