"use client";

import { MOODS } from "@/lib/moods";
import { useMood } from "./MoodProvider";
import { usePrefs } from "./Prefs";

export function MoodPills({ className = "", showHint = false }: { className?: string; showHint?: boolean }) {
  const { mood, setMood, toggleMood } = useMood();
  const active = MOODS.find((m) => m.id === mood);
  const { t } = usePrefs();

  return (
    <div className={className}>
      <div
        role="group"
        aria-label="Filter by mood"
        className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        <Pill active={mood === null} onClick={() => setMood(null)}>
          {t("mood.all")}
        </Pill>
        {MOODS.map((m) => (
          <Pill key={m.id} active={mood === m.id} onClick={() => toggleMood(m.id)}>
            {m.label}
          </Pill>
        ))}
      </div>
      {showHint && (
        <p className="mt-3 h-5 text-sm text-muted" aria-live="polite">
          {active ? active.hint : t("mood.hint")}
        </p>
      )}
    </div>
  );
}

export function Pill({
  active,
  onClick,
  children,
  tone = "amber",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  tone?: "amber" | "dusk";
}) {
  const on =
    tone === "amber"
      ? "border-amber/60 bg-amber-soft text-paper"
      : "border-dusk/70 bg-dusk-soft text-paper";
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={tone === "dusk" ? ({ "--ear": "#6c849a" } as React.CSSProperties) : undefined}
      className={`pill-cat mt-1.5 shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-sm whitespace-nowrap transition-colors duration-300 ${
        active ? on : "border-line text-muted hover:border-faint hover:text-paper"
      }`}
    >
      {children}
    </button>
  );
}
