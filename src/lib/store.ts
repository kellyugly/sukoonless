/**
 * Tiny localStorage helpers. Everything stays on this device; no accounts.
 * Private mode, full storage or disabled cookies just mean nothing is remembered.
 */
export function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw == null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function saveLocal(key: string, value: unknown) {
  try {
    if (value == null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: carry on without remembering */
  }
}

export const KEYS = {
  favs: "sukoonless.favs",
  recent: "sukoonless.recent",
  resume: "sukoonless.resume",
  hourSets: "sukoonless.hourSets",
  playlists: "sukoonless.playlists",
  ambience: "sukoonless.ambience",
} as const;
