"use client";

import { useEffect, useRef, useState } from "react";
import { SOUNDS, ambience, type Levels, type SoundId } from "@/lib/ambience";
import { KEYS, loadLocal, saveLocal } from "@/lib/store";

/** Open the mixer from anywhere. */
export const openAmbience = () => window.dispatchEvent(new Event("sukoon:ambience"));

const OFF: Levels = { rain: 0, waves: 0, wind: 0, fire: 0 };
const PRESETS: { label: string; levels: Levels }[] = [
  { label: "Rainy night", levels: { rain: 60, waves: 0, wind: 15, fire: 0 } },
  { label: "Cozy cabin", levels: { rain: 40, waves: 0, wind: 10, fire: 55 } },
  { label: "By the sea", levels: { rain: 0, waves: 65, wind: 25, fire: 0 } },
];

/** Layer rain, waves, wind or a fire under whatever is playing. Remembered on this device. */
export function AmbienceMixer() {
  const [open, setOpen] = useState(false);
  const [levels, setLevels] = useState<Levels>(OFF);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      // Show what is playing now, or what the listener last chose (silent until they press something).
      const live = ambience().levels;
      setLevels(Object.values(live).some((v) => v > 0) ? { ...live } : loadLocal<Levels>(KEYS.ambience, OFF));
      setOpen(true);
    };
    // The sleep timer ending also ends the background sounds.
    const sleep = () => {
      ambience().fadeOut(3);
      setLevels(OFF);
    };
    window.addEventListener("sukoon:ambience", show);
    window.addEventListener("sukoon:sleep-ended", sleep);
    return () => {
      window.removeEventListener("sukoon:ambience", show);
      window.removeEventListener("sukoon:sleep-ended", sleep);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => box.current?.querySelector<HTMLElement>("input")?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [open]);

  const apply = (next: Levels) => {
    for (const s of SOUNDS) ambience().set(s.id, next[s.id]);
    setLevels({ ...next });
    saveLocal(KEYS.ambience, next);
  };
  const set = (id: SoundId, v: number) => apply({ ...levels, [id]: v });

  if (!open) return null;
  const on = Object.values(levels).some((v) => v > 0);
  return (
    <div className="fixed inset-0 z-[66] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div ref={box} role="dialog" aria-modal="true" aria-label="Background sounds" className="w-full max-w-sm animate-fade-in rounded-t-3xl border border-line bg-night-2 p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Under your music</p>
            <p className="mt-1 font-serif text-2xl text-paper">Background sounds</p>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="cursor-pointer rounded-full px-2 text-xl leading-none text-muted hover:text-paper">
            ×
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" onClick={() => apply(p.levels)} className="btn-ghost !px-3 !py-1.5 text-xs">
              {p.label}
            </button>
          ))}
        </div>
        <ul className="mt-5 space-y-4">
          {SOUNDS.map((s) => (
            <li key={s.id}>
              <label className="flex items-center gap-4">
                <span className="w-12 text-sm text-paper">{s.label}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={levels[s.id]}
                  onChange={(e) => set(s.id, Number(e.target.value))}
                  aria-label={`${s.label} volume`}
                  aria-valuetext={levels[s.id] === 0 ? "off" : `${levels[s.id]} percent`}
                  className="seek h-6 min-w-0 flex-1 cursor-pointer"
                />
                <span className="w-9 text-right text-xs text-faint tabular-nums">{levels[s.id] || "off"}</span>
              </label>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-xs text-faint">Made on the spot, not recordings. They stop when your sleep timer ends.</p>
          <button type="button" onClick={() => apply(OFF)} disabled={!on} className="btn-ghost shrink-0 !py-1.5 text-xs disabled:opacity-40">
            Stop all
          </button>
        </div>
      </div>
    </div>
  );
}
