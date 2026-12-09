"use client";

import { useEffect, useRef, useState } from "react";
import { Thumb } from "./Embeds";
import type { Song } from "@/lib/types";
import { NAME_MAX, usePlaylists } from "./Playlists";

/** What is playing and what comes after it. Jump, drop a song, or keep the lot as a playlist. */
export function UpNext({ queue, index, onJump, onRemove, onClose, onShuffle, inside = false }: { queue: Song[]; index: number; onJump: (i: number) => void; onRemove: (i: number) => void; onClose: () => void; onShuffle: () => void; inside?: boolean }) {
  const { create, setNotice } = usePlaylists();
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const upcoming = queue.slice(index, index + 40);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div role="dialog" aria-label="Up next" className={`absolute right-2 z-10 flex ${inside ? "bottom-2" : "bottom-full mb-2"} max-h-[min(60vh,32rem)] w-[min(24rem,calc(100vw-1rem))] animate-fade-in flex-col rounded-2xl border border-line bg-night-2 p-3 shadow-[0_30px_80px_-20px_#000]`}>
      <div className="flex items-center justify-between px-1">
        <p className="eyebrow">
          Up next · {Math.max(0, queue.length - index - 1)}
        </p>
        <button type="button" onClick={onShuffle} className="ml-auto mr-1 cursor-pointer rounded-full px-3 py-1 text-xs text-muted hover:bg-white/5 hover:text-paper">
          Shuffle next
        </button>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close up next" className="cursor-pointer rounded-full px-2 text-xl leading-none text-muted hover:text-paper">
          ×
        </button>
      </div>
      <ol className="mt-2 min-h-0 overflow-y-auto">
        {upcoming.map((s, n) => {
          const i = index + n;
          return (
            <li key={`${s.id}-${i}`} className={`flex items-center gap-1 rounded-xl ${n === 0 ? "bg-amber-soft" : ""}`}>
              <button type="button" onClick={() => onJump(i)} aria-current={n === 0 ? "true" : undefined} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-white/[0.04]">
                <span className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md bg-night-3">{s.youtubeId && <Thumb id={s.youtubeId} />}</span>
                <span className="min-w-0">
                  <span className={`block truncate text-sm ${n === 0 ? "text-amber" : "text-paper"}`}>{s.title}</span>
                  <span className="block truncate text-xs text-muted">{n === 0 ? "Now playing" : s.artist}</span>
                </span>
              </button>
              {n > 0 && (
                <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${s.title} from the queue`} className="cursor-pointer rounded-full px-2 text-lg leading-none text-faint hover:text-paper">
                  ×
                </button>
              )}
            </li>
          );
        })}
      </ol>
      <form
        className="mt-2 flex gap-2 border-t border-line pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const id = create(name, queue.map((s) => s.id));
          setNote(`Saved as “${name.trim()}”. Find it in My music.`);
          setNotice({ id, text: `Saved as “${name.trim()}”` });
          setName("");
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} placeholder="Save this queue as…" aria-label="Name for a playlist made from this queue" className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-3 py-1.5 text-base text-paper placeholder:text-faint sm:text-sm" />
        <button type="submit" disabled={!name.trim()} className="cursor-pointer rounded-full bg-amber px-3 py-1.5 text-sm font-medium text-night disabled:cursor-default disabled:opacity-40">
          Save
        </button>
      </form>
      <p role="status" aria-live="polite" className="min-h-4 px-1 text-xs text-amber">
        {note}
      </p>
    </div>
  );
}
