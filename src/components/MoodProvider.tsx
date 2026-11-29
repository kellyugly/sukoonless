"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { MoodId } from "@/lib/types";
import { MOOD_IDS } from "@/lib/types";

/**
 * Global mood filter. Chosen once, it follows you across every page
 * (saved in localStorage, no account needed).
 */
interface MoodCtx {
  mood: MoodId | null;
  setMood: (m: MoodId | null) => void;
  toggleMood: (m: MoodId) => void;
}

const Ctx = createContext<MoodCtx>({ mood: null, setMood: () => {}, toggleMood: () => {} });
const KEY = "sukoonless:mood";

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const [mood, setMoodState] = useState<MoodId | null>(null);

  useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("mood");
      const saved = fromUrl ?? window.localStorage.getItem(KEY);
      if (saved && (MOOD_IDS as readonly string[]).includes(saved)) setMoodState(saved as MoodId);
    } catch {
      /* private mode etc. */
    }
  }, []);

  const setMood = useCallback((m: MoodId | null) => {
    setMoodState(m);
    try {
      if (m) window.localStorage.setItem(KEY, m);
      else window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMood = useCallback(
    (m: MoodId) => setMood(mood === m ? null : m),
    [mood, setMood],
  );

  return <Ctx.Provider value={{ mood, setMood, toggleMood }}>{children}</Ctx.Provider>;
}

export const useMood = () => useContext(Ctx);

/** Keep items matching the active mood (all items when no mood is set). */
export function byMood<T extends { moods: MoodId[] }>(items: T[], mood: MoodId | null): T[] {
  return mood ? items.filter((i) => i.moods.includes(mood)) : items;
}
