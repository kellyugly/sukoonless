"use client";

/**
 * Visitor preferences, kept only in this browser (no accounts):
 *  - language filter: Hindi, English, or all (content only; everything stays in English script)
 *  - 3 AM mode: an even darker, warmer, stiller look. Turns itself on between
 *    midnight and 5 AM unless the visitor has switched it off.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Article, Dialogue, Movie, Song } from "@/lib/types";
import { t as translate, type Lang, type StrKey } from "@/lib/i18n";

interface PrefsCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  chosen: boolean | null; // null = not read from storage yet
  night: boolean;
  setNight: (on: boolean) => void;
  /** Larger text across the site. */
  bigText: boolean;
  setBigText: (on: boolean) => void;
  /** The roaming cat. */
  catOn: boolean;
  setCatOn: (on: boolean) => void;
  t: (k: StrKey) => string;
}

const Ctx = createContext<PrefsCtx>({
  lang: "both",
  setLang: () => {},
  chosen: null,
  night: false,
  setNight: () => {},
  bigText: false,
  setBigText: () => {},
  catOn: true,
  setCatOn: () => {},
  t: (k) => translate(k, "both"),
});

const LANG_KEY = "sukoonless:lang";
const NIGHT_KEY = "sukoonless:night";
const CAT_KEY = "sukoonless:cat";
const BIG_KEY = "sukoonless:bigtext";

export function PrefsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("both");
  const [chosen, setChosen] = useState<boolean | null>(null);
  const [night, setNightState] = useState(false);
  const [catOn, setCatState] = useState(true);
  const [bigText, setBigState] = useState(false);

  useEffect(() => {
    try {
      // ?lang=hi|en|both in a shared link wins over what's saved.
      const fromUrl = new URLSearchParams(window.location.search).get("lang");
      if (fromUrl === "hi" || fromUrl === "en" || fromUrl === "both") window.localStorage.setItem(LANG_KEY, fromUrl);
      const l = window.localStorage.getItem(LANG_KEY) as Lang | null;
      if (l === "hi" || l === "en" || l === "both") {
        setLangState(l);
        setChosen(true);
      } else setChosen(false);
      const n = window.localStorage.getItem(NIGHT_KEY);
      const h = new Date().getHours();
      setNightState(n === "on" || (n === null && h >= 0 && h < 5));
      setCatState(window.localStorage.getItem(CAT_KEY) !== "off");
      setBigState(window.localStorage.getItem(BIG_KEY) === "on");
    } catch {
      setChosen(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("deep-night", night);
  }, [night]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    setChosen(true);
    try {
      window.localStorage.setItem(LANG_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const setNight = useCallback((on: boolean) => {
    setNightState(on);
    try {
      window.localStorage.setItem(NIGHT_KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
  }, []);

  const setCatOn = useCallback((on: boolean) => {
    setCatState(on);
    try {
      window.localStorage.setItem(CAT_KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("big-text", bigText);
  }, [bigText]);
  const setBigText = useCallback((on: boolean) => {
    setBigState(on);
    try {
      window.localStorage.setItem(BIG_KEY, on ? "on" : "off");
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback((k: StrKey) => translate(k, lang), [lang]);

  return <Ctx.Provider value={{ lang, setLang, chosen, night, setNight, bigText, setBigText, catOn, setCatOn, t }}>{children}</Ctx.Provider>;
}

export const usePrefs = () => useContext(Ctx);

/* ------------------------------------------------- content by language */

const INDIAN = new Set(["Bollywood", "Indian Cinema", "Indian OTT"]);

export function songsFor(songs: Song[], lang: Lang) {
  if (lang === "both") return songs;
  return songs.filter((s) => s.lang === "instrumental" || (lang === "hi" ? s.lang === "hindi" : s.lang === "english"));
}
export function dialoguesFor(d: Dialogue[], lang: Lang) {
  if (lang === "both") return d;
  return d.filter((x) => (lang === "hi" ? x.language === "Hindi" : x.language === "English"));
}
export function moviesFor(m: Movie[], lang: Lang) {
  if (lang === "both") return m;
  return m.filter((x) => (lang === "hi" ? INDIAN.has(x.origin) : !INDIAN.has(x.origin)));
}
/** Reads are written in English; in Hindi mode the India stories come first. */
export function articlesFor(a: Article[], lang: Lang) {
  if (lang !== "hi") return a;
  return [...a.filter((x) => x.region === "india"), ...a.filter((x) => x.region !== "india")];
}
