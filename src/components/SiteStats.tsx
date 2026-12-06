"use client";

import Link from "next/link";
import { CountUp, Reveal } from "./Motion";
import { openPalette } from "./CommandPalette";

export interface Stat {
  label: string;
  value: number;
  href: string;
}

/** The library in numbers, plus a quick way into Coke Studio and the search palette. */
export function SiteStats({ stats, coke }: { stats: Stat[]; coke: { hindi: number; bollywood: number; pakistani: number } }) {
  return (
    <section aria-label="The library in numbers" className="mx-auto max-w-page px-5 pt-20">
      <Reveal>
        <div className="card overflow-hidden">
          <div className="grid divide-y divide-line/60 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {stats.map((s) => (
              <Link key={s.label} href={s.href} className="group block px-6 py-7 transition-colors hover:bg-white/[0.03]">
                <CountUp to={s.value} className="block font-serif text-4xl text-paper transition-colors group-hover:text-amber sm:text-5xl" />
                <span className="mt-2 block text-sm text-muted">{s.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </Reveal>
      <div className="mt-6 grid gap-6 md:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <Link href="/coke-studio/" className="card group relative block h-full overflow-hidden p-7 transition-all duration-300 hover:-translate-y-0.5 hover:!border-amber/50">
            <span aria-hidden className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-amber/15 blur-3xl transition-opacity group-hover:opacity-100" />
            <span className="eyebrow relative">New: Coke Studio</span>
            <span className="relative mt-3 block font-serif text-3xl text-paper">Hindi, Bollywood and Pakistani, side by side.</span>
            <span className="relative mt-3 block max-w-lg text-sm leading-relaxed text-muted">
              {coke.hindi} Hindi, {coke.bollywood} Bollywood and {coke.pakistani} Pakistani sessions. Filter by mood, shuffle a side, or let it surprise you.
            </span>
            <span className="relative mt-5 inline-block text-sm text-amber transition-transform group-hover:translate-x-1">Open Coke Studio →</span>
          </Link>
        </Reveal>
        <Reveal delay={100}>
          <div className="card flex h-full flex-col justify-between p-7">
            <div>
              <span className="eyebrow">Move fast</span>
              <p className="mt-3 font-serif text-2xl text-paper">Jump anywhere in two keys.</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">Search pages, moods and shelves from one box, from any page.</p>
            </div>
            <button type="button" onClick={openPalette} className="btn-ghost mt-5 self-start">
              Open search <kbd className="rounded border border-line px-1.5 text-[10px] text-faint">⌘K</kbd>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
