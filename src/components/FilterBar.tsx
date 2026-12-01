"use client";

/**
 * The mood and language filters follow visitors across every page. This bar makes that visible:
 * "Showing 14 of 248 · Grief × · Hindi ×  [Show everything]", plus a small-result fallback so a
 * filtered page is never empty or misleadingly short.
 */
import { useMemo } from "react";
import { moodLabel } from "@/lib/moods";
import { useMood } from "./MoodProvider";
import { usePrefs } from "./Prefs";

const LANG_LABEL = { hi: "Hindi", en: "English", both: "All" } as const;
const FEW = 6;

/** Is a global filter narrowing this page? (Pages that don't filter by language pass usesLang=false.) */
export function useFilterActive(usesLang = true) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  return !!mood || (usesLang && lang !== "both");
}

/**
 * Fewer than 6 matches: show them first, then everything else from the full library.
 * `split` is where the "More from the full library" divider goes (-1 = none).
 * `zero` = nothing matched, so the page shows the full list under a short note.
 */
export function useFallback<T>(filtered: T[], pool: T[], active: boolean) {
  return useMemo(() => {
    if (!active || filtered.length >= FEW) return { items: filtered, split: -1, zero: false };
    const seen = new Set(filtered);
    const extra = pool.filter((x) => !seen.has(x));
    if (!filtered.length) return { items: extra, split: -1, zero: extra.length > 0 };
    return { items: [...filtered, ...extra], split: extra.length ? filtered.length : -1, zero: false };
  }, [filtered, pool, active]);
}

export function FilterBar({ shown, total, usesLang = true, className = "" }: { shown: number; total: number; usesLang?: boolean; className?: string }) {
  const { mood, setMood } = useMood();
  const { lang, setLang } = usePrefs();
  const langOn = usesLang && lang !== "both";
  const active = !!mood || langOn;
  const chip =
    "inline-flex items-center gap-1 rounded-full border border-amber/50 bg-amber-soft py-0.5 pr-1 pl-2.5 text-xs text-paper";
  const x = "flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-sm leading-none text-muted hover:bg-white/10 hover:text-paper";

  return (
    <>
      {/* screen readers hear every change of filter or count */}
      <p className="sr-only" aria-live="polite">
        {active ? `Showing ${shown} of ${total}` : ""}
      </p>
      {active && (
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line/70 bg-night-2/60 px-4 py-2.5 text-sm text-muted ${className}`}>
          <span className="tabular-nums">
            Showing <span className="text-paper">{shown}</span> of {total}
          </span>
          {mood && (
            <span className={chip}>
              {moodLabel(mood)}
              <button type="button" onClick={() => setMood(null)} aria-label={`Clear ${moodLabel(mood)} filter`} className={x}>
                ×
              </button>
            </span>
          )}
          {langOn && (
            <span className={chip}>
              {LANG_LABEL[lang]}
              <button type="button" onClick={() => setLang("both")} aria-label={`Clear ${LANG_LABEL[lang]} filter`} className={x}>
                ×
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setMood(null);
              setLang("both");
            }}
            className="ml-auto cursor-pointer text-xs text-paper underline decoration-line underline-offset-4 hover:decoration-amber"
          >
            Show everything
          </button>
        </div>
      )}
    </>
  );
}

/** "More from the full library" divider; spans the whole grid or all columns. */
export function MoreDivider({ className = "" }: { className?: string }) {
  return (
    <div role="separator" className={`col-span-full flex items-center gap-4 py-4 [column-span:all] ${className}`}>
      <span className="h-px flex-1 bg-line" />
      <span className="eyebrow">More from the full library</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** Shown when a filter matched nothing; the full list follows it. */
export function ZeroNote({ usesLang = true }: { usesLang?: boolean }) {
  const { mood } = useMood();
  const { lang } = usePrefs();
  const what = mood ? moodLabel(mood) : usesLang && lang !== "both" ? LANG_LABEL[lang] : "";
  return <p className="mb-6 font-serif text-lg text-muted italic">Nothing here for {what} yet. Here&apos;s everything else.</p>;
}
