"use client";

import { useEffect, useRef, useState } from "react";
import { usePlayer } from "./Player";
import { openPalette } from "./CommandPalette";

const KEYS: [string, string][] = [
  ["⌘K or Ctrl K", "Search songs, singers and moods"],
  ["K or Space", "Play or pause"],
  ["N", "Next song"],
  ["P", "Previous song"],
  ["?", "Show this list"],
];

/** Keyboard control of the player, with a list you can call up with "?". */
export function Shortcuts() {
  const { current, toggle, next, prev } = usePlayer();
  const [help, setHelp] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const player = useRef({ current, toggle, next, prev });
  player.current = { current, toggle, next, prev };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement | null;
      // Never steal keys from typing, or Space from a focused button or link.
      if (el?.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      if (e.key === "?") {
        e.preventDefault();
        setHelp(true);
        return;
      }
      const { current, toggle, next, prev } = player.current;
      if (!current) return;
      const k = e.key.toLowerCase();
      if (k === "k" || (e.key === " " && !el?.closest("button, a, summary, [role='button']"))) {
        e.preventDefault();
        toggle();
      } else if (k === "n") next();
      else if (k === "p") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!help) return;
    const before = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHelp(false);
      if (e.key === "Tab") e.preventDefault(); // one control here: keep focus on it
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [help]);

  if (!help) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setHelp(false)}>
      <div role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" className="w-full max-w-sm animate-fade-in rounded-2xl border border-line bg-night-2 p-6">
        <p className="font-serif text-2xl text-paper">Keyboard shortcuts</p>
        <dl className="mt-5 space-y-3">
          {KEYS.map(([key, what]) => (
            <div key={key} className="flex items-center justify-between gap-4 text-sm">
              <dt className="text-muted">{what}</dt>
              <dd>
                <kbd className="rounded border border-line px-2 py-1 text-xs whitespace-nowrap text-paper">{key}</kbd>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex justify-between gap-3">
          <button
            ref={closeRef}
            type="button"
            className="btn-ghost"
            onClick={() => setHelp(false)}
          >
            Close
          </button>
          <button
            type="button"
            tabIndex={-1}
            className="text-sm text-amber"
            onClick={() => {
              setHelp(false);
              openPalette();
            }}
          >
            Open search
          </button>
        </div>
      </div>
    </div>
  );
}
