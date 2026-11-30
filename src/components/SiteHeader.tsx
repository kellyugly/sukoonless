"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RealCatBadge } from "./RealCat";
import { usePrefs } from "./Prefs";
import { SukoonMark } from "./Welcome";
import type { Lang } from "@/lib/i18n";
import type { StrKey } from "@/lib/i18n";

const NAV: { href: string; key: StrKey }[] = [
  { href: "/music/", key: "nav.music" },
  { href: "/dialogues/", key: "nav.dialogues" },
  { href: "/watch/", key: "nav.watch" },
  { href: "/reads/", key: "nav.reads" },
  { href: "/shelf/", key: "nav.shelf" },
  { href: "/lighter/", key: "nav.lighter" },
  { href: "/whispers/", key: "nav.whispers" },
  { href: "/no-contact/", key: "nav.nocontact" },
];

const LANGS: { id: Lang; label: string; title: string }[] = [
  { id: "both", label: "All", title: "Hindi and English together" },
  { id: "hi", label: "Hindi", title: "Hindi songs, lines and films only" },
  { id: "en", label: "English", title: "English songs, lines and films only" },
];

export function SiteHeader() {
  const path = usePathname() ?? "/";
  const p = path.endsWith("/") ? path : path + "/";
  const isActive = (href: string) => p.startsWith(href);
  const { t, lang, setLang, night, setNight } = usePrefs();

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-night/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 sm:py-3.5">
        <Link href="/" className="group flex items-center gap-2.5" aria-label="Sukoonless home">
          <RealCatBadge className="h-9 w-9 transition-transform duration-300 group-hover:-rotate-6" />
          <SukoonMark />
        </Link>

        <div className="ml-auto flex items-center gap-2 lg:order-last">
          <div role="group" aria-label={t("lang.label")} className="flex rounded-full border border-line p-0.5 text-xs">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                title={l.title}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className={`cursor-pointer rounded-full px-2.5 py-1 transition-colors ${
                  lang === l.id ? "bg-paper text-night" : "text-muted hover:text-paper"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={night}
            onClick={() => setNight(!night)}
            title="3 AM mode: darker, warmer, stiller"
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

        <nav aria-label="Main" className="no-scrollbar -mx-5 w-full overflow-x-auto px-5 sm:mx-0 sm:w-auto sm:px-0 lg:ml-auto">
          <ul className="flex gap-5 text-sm sm:gap-7">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  aria-current={isActive(n.href) ? "page" : undefined}
                  className={`relative py-1 whitespace-nowrap transition-colors ${isActive(n.href) ? "text-paper" : "text-muted hover:text-paper"}`}
                >
                  {t(n.key)}
                  {isActive(n.href) && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-amber" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
