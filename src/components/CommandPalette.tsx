"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MOODS } from "@/lib/moods";
import { useMood } from "./MoodProvider";

type Item = { id: string; label: string; hint: string; group: string; run: (r: ReturnType<typeof useRouter>) => void };

const PAGES: { href: string; label: string; hint: string }[] = [
  { href: "/music/", label: "Music", hint: "Songs by mood, playing on the page" },
  { href: "/music/#this-hour", label: "Songs for this hour", hint: "A small set picked by the time of day" },
  { href: "/coke-studio/", label: "Coke Studio", hint: "Hindi, Bollywood and Pakistani sessions" },
  { href: "/dialogues/", label: "Dialogues", hint: "Film and series lines that say it" },
  { href: "/watch/", label: "Watch", hint: "Films and series for the mood" },
  { href: "/reads/", label: "Reads", hint: "Gentle stories and voices" },
  { href: "/tonight/", label: "Tonight", hint: "Three questions, one small mix" },
  { href: "/lighter/", label: "Lighter", hint: "Small, kind jokes" },
  { href: "/whispers/", label: "Whispers", hint: "One anonymous line" },
  { href: "/no-contact/", label: "No contact", hint: "A private day counter" },
  { href: "/contribute/", label: "Contribute", hint: "Add something that helped you" },
];

const SHELVES: { id: string; label: string }[] = [
  { id: "ambient", label: "Ambient & lo-fi shelf" },
  { id: "coke", label: "Coke Studio shelf" },
  { id: "film", label: "Bollywood shelf" },
  { id: "ghazal", label: "Ghazals shelf" },
  { id: "classic", label: "Old gold shelf" },
  { id: "indie", label: "Indie shelf" },
  { id: "jazz", label: "Jazz shelf" },
  { id: "blues", label: "Blues & soul shelf" },
];

/** Open it from anywhere with this. The header button uses it too. */
export const openPalette = () => window.dispatchEvent(new Event("sukoon:palette"));

export function CommandPalette() {
  const router = useRouter();
  const { setMood } = useMood();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const items = useMemo<Item[]>(
    () => [
      ...PAGES.map((p) => ({ id: p.href, label: p.label, hint: p.hint, group: "Go to", run: (r: ReturnType<typeof useRouter>) => r.push(p.href) })),
      ...["hindi", "bollywood", "pakistani"].map((s) => ({
        id: `coke-${s}`,
        label: `Coke Studio: ${s[0].toUpperCase()}${s.slice(1)}`,
        hint: "Open that side of the shelf",
        group: "Coke Studio",
        run: (r: ReturnType<typeof useRouter>) => r.push(`/coke-studio/?style=${s}`),
      })),
      ...SHELVES.map((s) => ({ id: `shelf-${s.id}`, label: s.label, hint: "Songs, one shelf", group: "Shelves", run: (r: ReturnType<typeof useRouter>) => r.push(`/music/?shelf=${s.id}`) })),
      ...MOODS.map((m) => ({
        id: `mood-${m.id}`,
        label: m.label,
        hint: m.hint,
        group: "Mood",
        run: (r: ReturnType<typeof useRouter>) => {
          setMood(m.id);
          r.push(`/mood/${m.id}/`);
        },
      })),
      {
        id: "surprise",
        label: "Surprise me",
        hint: "Jump to a random page",
        group: "Actions",
        run: (r) => r.push(PAGES[Math.floor(Math.random() * PAGES.length)].href),
      },
    ],
    [setMood],
  );

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    return items.filter((x) => `${x.label} ${x.hint} ${x.group}`.toLowerCase().includes(t));
  }, [items, q]);

  useEffect(() => setI(0), [q, open]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("sukoon:palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("sukoon:palette", onOpen);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    setQ("");
    const t = window.setTimeout(() => inputRef.current?.focus(), 30);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: "nearest" });
  }, [i]);

  if (!open) return null;
  const go = (it?: Item) => {
    if (!it) return;
    setOpen(false);
    it.run(router);
  };
  let lastGroup = "";
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Search and jump" className="w-full max-w-xl animate-fade-in overflow-hidden rounded-2xl border border-line bg-night-2 shadow-[0_40px_120px_-30px_#000]">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setI((n) => Math.min(shown.length - 1, n + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setI((n) => Math.max(0, n - 1));
              } else if (e.key === "Enter") go(shown[i]);
            }}
            placeholder="Jump to a page, a mood, a shelf…"
            aria-label="Search and jump"
            className="h-14 w-full bg-transparent text-paper outline-none placeholder:text-faint"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[10px] text-faint sm:block">Esc</kbd>
        </div>
        <ul ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
          {shown.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">Nothing here. Try “mood”, “jazz” or “coke”.</li>}
          {shown.map((it, n) => {
            const head = it.group !== lastGroup ? ((lastGroup = it.group), <li key={`h-${it.group}`} role="presentation" className="eyebrow px-3 pt-3 pb-1">{it.group}</li>) : null;
            return (
              <li key={it.id} role="presentation">
                {head}
                <button
                  type="button"
                  role="option"
                  aria-selected={n === i}
                  data-i={n}
                  onMouseEnter={() => setI(n)}
                  onClick={() => go(it)}
                  className={`flex w-full cursor-pointer items-baseline justify-between gap-4 rounded-xl px-3 py-2.5 text-left ${n === i ? "bg-amber-soft text-paper" : "text-paper"}`}
                >
                  <span className="text-sm">{it.label}</span>
                  <span className="truncate text-xs text-faint">{it.hint}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-faint">
          <span>↑ ↓ to move · Enter to open</span>
          <span>⌘K / Ctrl K anywhere</span>
        </div>
      </div>
    </div>
  );
}
