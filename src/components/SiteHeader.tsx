"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LofiCatFace } from "./LofiCat";
import { usePrefs } from "./Prefs";
import { SukoonMark } from "./Welcome";
import { ShareButton } from "./Share";
import type { Lang } from "@/lib/i18n";

const NAV = [
  { href: "/music/", label: "Music" },
  { href: "/dialogues/", label: "Dialogues" },
  { href: "/watch/", label: "Watch" },
  { href: "/reads/", label: "Reads", also: ["/shelf/"] },
];

const MORE = [
  { href: "/lighter/", label: "Lighter", hint: "Small, kind jokes" },
  { href: "/whispers/", label: "Whispers", hint: "One anonymous line" },
  { href: "/no-contact/", label: "No contact", hint: "A private day counter" },
];

const LANGS: { id: Lang; label: string; title: string }[] = [
  { id: "both", label: "All", title: "Hindi and English together" },
  { id: "hi", label: "Hindi", title: "Hindi songs, lines and films only" },
  { id: "en", label: "English", title: "English songs, lines and films only" },
];

export function SiteHeader() {
  const path = usePathname() ?? "/";
  const p = path.endsWith("/") ? path : path + "/";
  const isActive = (href: string, also: string[] = []) => [href, ...also].some((h) => p.startsWith(h));
  const { lang, setLang, night, setNight } = usePrefs();
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement>(null);
  const moreActive = MORE.some((m) => p.startsWith(m.href));

  useEffect(() => setOpen(false), [path]);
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
    <header className="sticky top-0 z-40 border-b border-line/60 bg-night/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:py-3.5">
        <Link href="/" className="group flex items-center gap-2" aria-label="Sukoonless home">
          <LofiCatFace className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6" />
          <SukoonMark />
        </Link>

        <div className="ml-auto flex items-center gap-2 lg:order-last">
          <ShareButton variant="nav" />
          <div role="group" aria-label="Language" className="flex rounded-full border border-line p-0.5 text-xs">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                title={l.title}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${lang === l.id ? "bg-paper text-night" : "text-muted hover:text-paper"}`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={night}
            onClick={() => setNight(!night)}
            aria-label="3 AM mode: switch to a darker, warmer theme"
            title="3 AM mode: switch to a darker, warmer, stiller theme"
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs transition-colors ${
              night ? "border-amber/60 bg-amber-soft text-paper" : "border-line text-muted hover:text-paper"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
              <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
            </svg>
            <span className="hidden sm:inline">3 AM</span>
          </button>
        </div>

        <nav aria-label="Main" className="w-full sm:w-auto lg:ml-auto">
          <ul className="flex items-center gap-5 text-sm sm:gap-7">
            {NAV.map((n) => {
              const active = isActive(n.href, n.also);
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={active ? "page" : undefined} className={linkCls(active)}>
                    {n.label}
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
    </header>
  );
}
