"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LofiCatFace } from "./LofiCat";
import { usePrefs } from "./Prefs";
import { useMood } from "./MoodProvider";
import { moodLabel } from "@/lib/moods";
import { SukoonMark } from "./Welcome";
import { ShareButton } from "./Share";
import { openPalette } from "./CommandPalette";
import { usePlaylists } from "./Playlists";
import { openAmbience } from "./AmbienceMixer";
import type { Lang } from "@/lib/i18n";

const NAV = [
  { href: "/music/", label: "Music", also: ["/coke-studio/"] },
  { href: "/music/?shelf=mine", label: "My music" },
  { href: "/dialogues/", label: "Dialogues" },
  { href: "/watch/", label: "Watch" },
  { href: "/reads/", label: "Reads", also: ["/shelf/"] },
  { href: "/app/", label: "Get the app" },
];

const MORE = [
  { href: "/tonight/", label: "Tonight", hint: "Three questions, one small mix" },
  { href: "/lighter/", label: "Lighter", hint: "Small, kind jokes" },
  { href: "/whispers/", label: "Whispers", hint: "One anonymous line" },
  { href: "/no-contact/", label: "No contact", hint: "A private day counter" },
  { href: "/no-contact/#dont-send", label: "Don't send it", hint: "Write it here instead" },
];

const LANGS: { id: Lang; label: string; title: string }[] = [
  { id: "both", label: "All", title: "Hindi and English together" },
  { id: "hi", label: "Hindi", title: "Hindi songs, lines and films only" },
  { id: "en", label: "English", title: "English songs, lines and films only" },
];

/** Language, lights and text size, behind one button. */
function DisplayMenu() {
  const { lang, setLang, night, setNight, bigText, setBigText } = usePrefs();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Display settings: language, lights and text size"
        title="Language, lights and text size"
        onClick={() => setOpen((o) => !o)}
        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border font-serif text-sm transition-colors ${open ? "border-amber/60 bg-amber-soft text-paper" : "border-line text-muted hover:text-paper"}`}
      >
        Aa
      </button>
      {open && (
        <div role="dialog" aria-label="Display settings" className="absolute right-0 z-50 mt-3 w-64 animate-fade-in rounded-2xl border border-line bg-night-2 p-4 shadow-[0_24px_60px_-20px_#000]">
          <p className="eyebrow">Language</p>
          <div role="group" aria-label="Language" className="mt-2 flex rounded-full border border-line p-0.5 text-sm">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                title={l.title}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className={`flex-1 cursor-pointer rounded-full py-1.5 transition-colors ${lang === l.id ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setOpen(false); openAmbience(); }} className="mt-4 flex w-full cursor-pointer items-center justify-between rounded-xl border border-line px-3 py-2 text-left text-sm text-paper hover:border-amber/60">
            <span>Background sounds</span>
            <span className="text-xs text-muted">rain, waves, fire</span>
          </button>
          <Toggle label="Bigger text" on={bigText} onClick={() => setBigText(!bigText)} />
          <Toggle label="Lights low (3 AM mode)" on={night} onClick={() => setNight(!night)} />
          <div className="mt-4 border-t border-line pt-3">
            <ShareButton variant="footer" />
          </div>
        </div>
      )}
    </div>
  );
}

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="mt-3 flex w-full cursor-pointer items-center justify-between gap-3 text-left text-sm text-paper">
      <span>{label}</span>
      <span aria-hidden className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${on ? "bg-amber" : "bg-line"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-night transition-all ${on ? "left-5" : "left-1"}`} />
      </span>
    </button>
  );
}

export function SiteHeader() {
  const { lists } = usePlaylists();
  const path = usePathname() ?? "/";
  const p = path.endsWith("/") ? path : path + "/";
  const isActive = (href: string, also: string[] = []) => [href, ...also].some((h) => p.startsWith(h));
  const { lang, setLang, night, setNight, bigText, setBigText } = usePrefs();
  const { mood, setMood } = useMood();
  // The active mood, visible from every page, with its own ×.
  const moodChip = mood ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber/50 bg-amber-soft py-0.5 pr-1 pl-2.5 text-xs whitespace-nowrap text-paper">
      {moodLabel(mood)}
      <button
        type="button"
        onClick={() => setMood(null)}
        aria-label={`Clear ${moodLabel(mood)} filter`}
        title="Show every mood again"
        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-sm leading-none text-muted hover:bg-white/10 hover:text-paper"
      >
        ×
      </button>
    </span>
  ) : null;
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);
  const moreActive = MORE.some((m) => p.startsWith(m.href));
  // Phones only: one compact row with a menu sheet, and the bar slides away while scrolling down.
  const [sheet, setSheet] = useState(false);
  const [tucked, setTucked] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => setSheet(false), [path]);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6) return;
      setTucked(y > last && y > 56);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [sheet]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const linkCls = (active: boolean) => `relative py-1 whitespace-nowrap transition-colors ${active ? "text-paper" : "text-muted hover:text-paper"}`;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-line/60 bg-night/80 backdrop-blur-md max-sm:transition-transform max-sm:duration-300 ${
        tucked && !sheet ? "max-sm:-translate-y-full" : ""
      }`}
    >
      <div className="tv-bar mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 max-sm:h-14 max-sm:flex-nowrap max-sm:py-0 sm:py-3.5">
        <Link href="/" className="group flex items-center gap-2" aria-label="Sukoonless home">
          <LofiCatFace className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6" />
          <span className={path === "/" ? "max-sm:hidden" : ""}>
            <SukoonMark />
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2 sm:hidden">
        {moodChip}
        <button
          type="button"
          onClick={() => setSheet((o) => !o)}
          aria-expanded={sheet}
          aria-controls="mobile-menu"
          aria-label={sheet ? "Close menu" : "Open menu"}
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line text-paper"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
            {sheet ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h10" />}
          </svg>
        </button>
        </div>

        <div className="tv-tools ml-auto hidden items-center gap-2 sm:flex lg:order-last lg:ml-0">
          {moodChip}
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search songs, singers and moods (Command K)"
            title="Search (⌘K / Ctrl K)"
            className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line px-3 text-xs text-muted transition-colors hover:border-amber/60 hover:text-paper"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span>Search</span>
            <kbd className="hidden rounded border border-line px-1 text-[10px] xl:block">⌘K</kbd>
          </button>
          <DisplayMenu />
        </div>

        <nav aria-label="Main" className="tv-nav hidden w-full sm:block sm:w-auto lg:ml-auto">
          <ul className="flex items-center gap-5 text-sm sm:gap-7 lg:gap-5 xl:gap-7">
            {NAV.map((n) => {
              const active = isActive(n.href, n.also);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
                    {n.label}
                    {n.label === "My music" && lists.length > 0 && <span className="ml-1.5 rounded-full bg-amber-soft px-1.5 text-[10px] text-amber tabular-nums">{lists.length}</span>}
                    {active && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-amber" aria-hidden />}
                  </Link>
                </li>
              );
            })}
            <li ref={moreRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen((o) => !o)}
                className={`${linkCls(moreActive || open)} flex cursor-pointer items-center gap-1`}
              >
                More
                <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
                {moreActive && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-amber" aria-hidden />}
              </button>
              {open && (
                <ul role="menu" className="absolute right-0 z-50 mt-3 w-56 animate-fade-in rounded-2xl border border-line bg-night-2/95 p-2 shadow-[0_24px_60px_-20px_#000] backdrop-blur-md sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
                  {MORE.map((m) => (
                    <li key={m.href} role="none">
                      <Link
                        role="menuitem"
                        href={m.href}
                        className={`block rounded-xl px-3 py-2.5 transition-colors hover:bg-white/[0.04] ${p.startsWith(m.href) ? "text-amber" : "text-paper"}`}
                      >
                        <span className="block text-sm">{m.label}</span>
                        <span className="block text-xs text-faint">{m.hint}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          </ul>
        </nav>
      </div>

      {sheet && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full h-[calc(100dvh-3.5rem)] animate-fade-in overflow-y-auto border-t border-line/60 bg-night/95 px-5 pt-6 pb-10 backdrop-blur-md sm:hidden"
        >
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {[...NAV, ...MORE].map((n) => {
                const active = isActive(n.href, "also" in n ? n.also : []);
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`block border-b border-line/40 py-3 font-serif text-2xl ${active ? "text-amber" : "text-paper"}`}
                    >
                      {n.label}
                      {"hint" in n && <span className="ml-3 font-sans text-xs text-faint">{n.hint}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <button type="button" onClick={() => { setSheet(false); openPalette(); }} className="btn-ghost mt-8">
            Search and jump
          </button>
          <p className="eyebrow mt-8 mb-3">Language</p>
          <div role="group" aria-label="Language" className="flex w-max rounded-full border border-line p-0.5 text-sm">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                title={l.title}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className={`cursor-pointer rounded-full px-4 py-1.5 transition-colors ${lang === l.id ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              aria-pressed={bigText}
              onClick={() => setBigText(!bigText)}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors ${bigText ? "border-amber/60 bg-amber-soft text-paper" : "border-line text-muted"}`}
            >
              Bigger text
            </button>
            <button
              type="button"
              aria-pressed={night}
              onClick={() => setNight(!night)}
              aria-label="3 AM mode: switch to a darker, warmer theme"
              title="3 AM mode: switch to a darker, warmer, stiller theme"
              className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                night ? "border-amber/60 bg-amber-soft text-paper" : "border-line text-muted hover:text-paper"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
              </svg>
              Lights low
            </button>
            <ShareButton variant="hero" />
          </div>
        </div>
      )}
    </header>
  );
}
