"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { MoodId } from "@/lib/types";
import { MOOD_IDS } from "@/lib/types";
import { moodLabel } from "@/lib/moods";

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
const HINT_KEY = "sukoonless:moodHintShown";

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

  // One-time hint, the first time a visitor picks a mood themselves.
  const [hint, setHint] = useState<MoodId | null>(null);
  useEffect(() => {
    if (!hint) return;
    const id = window.setTimeout(() => setHint(null), 4000);
    return () => window.clearTimeout(id);
  }, [hint]);

  const setMood = useCallback((m: MoodId | null) => {
    setMoodState(m);
    // Keep the mood in the address bar (no reload), so a copied link carries it.
    try {
      const u = new URL(window.location.href);
      if (m) u.searchParams.set("mood", m);
      else u.searchParams.delete("mood");
      window.history.replaceState(null, "", u.toString());
    } catch {
      /* ignore */
    }
    try {
      if (m) window.localStorage.setItem(KEY, m);
      else window.localStorage.removeItem(KEY);
      if (m && !window.localStorage.getItem(HINT_KEY)) {
        window.localStorage.setItem(HINT_KEY, "1");
        setHint(m);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMood = useCallback(
    (m: MoodId) => setMood(mood === m ? null : m),
    [mood, setMood],
  );

  return (
    <Ctx.Provider value={{ mood, setMood, toggleMood }}>
      {children}
      {hint && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-60 z-[60] flex animate-fade-in justify-center px-5 sm:bottom-40"
        >
          <p className="max-w-md rounded-2xl border border-amber/40 bg-night-2/95 px-5 py-3 text-center text-sm leading-relaxed text-paper shadow-[0_24px_60px_-20px_#000] backdrop-blur-md">
            {moodLabel(hint)} is now applied on every page. Tap × anytime to see everything.
          </p>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useMood = () => useContext(Ctx);

/** Keep items matching the active mood (all items when no mood is set). */
export function byMood<T extends { moods: MoodId[] }>(items: T[], mood: MoodId | null): T[] {
  return mood ? items.filter((i) => i.moods.includes(mood)) : items;
}
