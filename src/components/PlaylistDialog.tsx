"use client";

import { useEffect, useRef, useState } from "react";
import { usePlayer } from "./Player";
import { NAME_MAX, usePlaylists } from "./Playlists";

/** One window for everything you can do with a song: play it next, queue it, or file it in a playlist. */
export function PlaylistDialog() {
  const { adding: song, openAdd, lists, toggle, create } = usePlaylists();
  const { playNext, addToQueue } = usePlayer();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!song) return;
    setName("");
    setNote("");
    const before = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => box.current?.querySelector<HTMLElement>("button")?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") openAdd(null);
      if (e.key !== "Tab" || !box.current) return;
      // keep the focus inside the window
      const items = [...box.current.querySelectorAll<HTMLElement>("button:not([disabled]), input")];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      before?.focus?.();
    };
  }, [song, openAdd]);

  if (!song) return null;
  const row = "flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-paper hover:bg-white/[0.05]";

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4" onMouseDown={(e) => e.target === e.currentTarget && openAdd(null)}>
      <div ref={box} role="dialog" aria-modal="true" aria-label={`Add ${song.title}`} className="flex max-h-[85vh] w-full max-w-sm animate-fade-in flex-col rounded-t-3xl border border-line bg-night-2 p-4 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 px-1">
          <div className="min-w-0">
            <p className="truncate font-serif text-xl text-paper">{song.title}</p>
            <p className="truncate text-xs text-muted">{song.artist}</p>
          </div>
          <button type="button" onClick={() => openAdd(null)} aria-label="Close" className="cursor-pointer rounded-full px-2 text-xl leading-none text-muted hover:text-paper">
            ×
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="btn-ghost justify-center"
            onClick={() => {
              playNext(song);
              openAdd(null);
            }}
          >
            Play next
          </button>
          <button
            type="button"
            className="btn-ghost justify-center"
            onClick={() => {
              addToQueue(song);
              openAdd(null);
            }}
          >
            Add to queue
          </button>
        </div>

        <p className="eyebrow mt-5 px-1">Playlists</p>
        <ul className="mt-2 min-h-0 overflow-y-auto">
          {lists.length === 0 && <li className="px-3 py-2 text-sm text-muted">No playlists yet. Name one below.</li>}
          {lists.map((p) => {
            const has = p.ids.includes(song.id);
            return (
              <li key={p.id}>
                <button type="button" role="checkbox" aria-checked={has} onClick={() => toggle(p.id, song.id)} className={row}>
                  <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${has ? "border-amber bg-amber text-night" : "border-line"}`}>
                    {has ? "✓" : ""}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="text-xs text-faint tabular-nums">{p.ids.length}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <form
          className="mt-3 flex gap-2 border-t border-line pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            create(name, [song.id]);
            setNote(`Added to “${name.trim()}”`);
            setName("");
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={NAME_MAX}
            placeholder="New playlist name"
            aria-label="New playlist name"
            className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 py-2 text-base text-paper placeholder:text-faint sm:text-sm"
          />
          <button type="submit" disabled={!name.trim()} className="cursor-pointer rounded-full bg-amber px-4 py-2 text-sm font-medium text-night disabled:cursor-default disabled:opacity-40">
            Create
          </button>
        </form>
        <p role="status" aria-live="polite" className="min-h-4 px-1 pt-1 text-xs text-amber">
          {note}
        </p>
      </div>
    </div>
  );
}
