"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MOODS } from "@/lib/moods";
import { useMood } from "./MoodProvider";
import { usePlayer } from "./Player";
import { usePlaylists } from "./Playlists";
import { smartSearch } from "@/lib/smartSearch";
import { foldText, looseMatch } from "@/lib/search";
import type { Song } from "@/lib/types";

type Item = { id: string; label: string; hint: string; group: string; run: (r: ReturnType<typeof useRouter>) => void };
type Line = { id: string; quote: string; translation?: string; character: string; title: string };
type Index = { songs: Song[]; lines: Line[] };

const EXAMPLES = ["no rush", "unwind jazz", "sad pakistani", "lofi to sleep", "Atif Aslam"];

const PAGES: { href: string; label: string; hint: string }[] = [
  { href: "/music/", label: "Music", hint: "Songs by mood, playing on the page" },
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
  { id: "hindi", label: "Hindi & Bollywood" },
  { id: "coke", label: "Coke Studio" },
  { id: "ambient", label: "Ambient (lo-fi, rain, piano, ragas)" },
  { id: "jazz", label: "Jazz & blues" },
  { id: "english", label: "English" },
  { id: "mine", label: "My music and playlists" },
  { id: "saved", label: "Saved songs" },
];

/** Open it from anywhere with this. The header button uses it too. */
export const openPalette = () => window.dispatchEvent(new Event("sukoon:palette"));

export function CommandPalette() {
  const router = useRouter();
  const { setMood } = useMood();
  const { play, playAll } = usePlayer();
  const { lists } = usePlaylists();
  const [index, setIndex] = useState<Index | null>(null);
  const [failed, setFailed] = useState(false);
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
        run: (r: ReturnType<typeof useRouter>) => r.push(`/music/?shelf=coke&sub=${s}`),
      })),
      ...SHELVES.map((s) => ({ id: `shelf-${s.id}`, label: s.label, hint: "Open the collection", group: "Library", run: (r: ReturnType<typeof useRouter>) => r.push(`/music/?shelf=${s.id}`) })),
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
      ...lists.map((p) => ({
        id: p.id,
        label: p.name,
        hint: `${p.ids.length} songs`,
        group: "Your playlists",
        run: (r: ReturnType<typeof useRouter>) => r.push(`/music/?list=${p.id}`),
      })),
      {
        id: "surprise",
        label: "Surprise me",
        hint: "Jump to a random page",
        group: "Actions",
        run: (r) => r.push(PAGES[Math.floor(Math.random() * PAGES.length)].href),
      },
    ],
    [setMood, lists],
  );

  // The song list is fetched the first time the box opens, so pages stay light.
  useEffect(() => {
    if (!open || index) return;
    setFailed(false);
    fetch("/search.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: Index) => setIndex(d))
      .catch(() => setFailed(true));
  }, [open, index]);

  const found = useMemo(() => (index && q.trim().length > 1 ? smartSearch(index.songs, q) : []), [index, q]);

  const shown = useMemo<Item[]>(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    const out: Item[] = [];
    if (found.length > 1)
      out.push({
        id: "play-all",
        label: `▶ Play all ${found.length} matches`,
        hint: "Shuffled",
        group: "Songs",
        run: () => playAll(found, { shuffle: true }),
      });
    for (const s of found.slice(0, 7)) out.push({ id: `song-${s.id}`, label: s.title, hint: `${s.artist} · ${s.album}`, group: "Songs", run: () => play(s, found) });
    if (index && t.length > 2) {
      const f = foldText(t);
      for (const l of index.lines.filter((l) => looseMatch(foldText(`${l.quote} ${l.translation ?? ""} ${l.title} ${l.character}`), f)).slice(0, 3))
        out.push({ id: `line-${l.id}`, label: `“${l.quote}”`, hint: l.title, group: "Film lines", run: (r) => r.push("/dialogues/") });
    }
    return [...out, ...items.filter((x) => `${x.label} ${x.hint} ${x.group}`.toLowerCase().includes(t))];
  }, [items, q, found, index, play, playAll]);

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
            placeholder="Search songs, singers, moods…"
            aria-label="Search and jump"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={shown[i] ? `palette-${shown[i].id}` : undefined}
            className="h-14 w-full bg-transparent text-paper outline-none placeholder:text-faint"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[10px] text-faint sm:block">Esc</kbd>
        </div>
        {!q.trim() && (
          <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
            <span className="text-xs text-faint">Try</span>
            {EXAMPLES.map((x) => (
              <button
                key={x}
                type="button"
                onClick={() => {
                  setQ(x);
                  inputRef.current?.focus();
                }}
                className="cursor-pointer rounded-full border border-line px-3 py-1 text-xs text-muted hover:border-amber/60 hover:text-paper"
              >
                {x}
              </button>
            ))}
          </div>
        )}
        <p className="sr-only" role="status">
          {q.trim() ? `${shown.length} results` : ""}
        </p>
        <ul ref={listRef} id="palette-list" role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
          {shown.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-muted">
              {failed ? "Couldn’t load the song list. Check your connection and try again." : !index ? "Loading songs…" : "Nothing here. Try a singer, a mood like “calm”, or “ghazal”."}
            </li>
          )}
          {shown.map((it, n) => {
            const head = it.group !== lastGroup ? ((lastGroup = it.group), <li key={`h-${it.group}`} role="presentation" className="eyebrow px-3 pt-3 pb-1">{it.group}</li>) : null;
            return (
              <li key={it.id} role="presentation">
                {head}
                <button
                  type="button"
                  role="option"
                  id={`palette-${it.id}`}
                  aria-selected={n === i}
                  data-i={n}
                  onMouseEnter={() => setI(n)}
                  onClick={() => go(it)}
                  className={`flex w-full cursor-pointer items-baseline justify-between gap-4 rounded-xl px-3 py-2.5 text-left ${n === i ? "bg-amber-soft text-paper" : "text-paper"}`}
                >
                  <span className="min-w-0 truncate text-sm">{it.label}</span>
                  <span className="max-w-[50%] shrink-0 truncate text-xs text-muted">{it.hint}</span>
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
