export const ytThumb = (id: string, size: "hq" | "mq" | "sd" = "hq") =>
  `https://i.ytimg.com/vi/${id}/${size}default.jpg`;

export const ytWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export const spotifySearch = (q: string) => `https://open.spotify.com/search/${encodeURIComponent(q)}`;
export const spotifyTrack = (id: string) => `https://open.spotify.com/track/${id}`;

/** Small deterministic PRNG so shuffles match between build and browser. */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffle<T>(list: T[], rnd: () => number = Math.random): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
