"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePlayer } from "./Player";
import { NAME_MAX, playlistLink, usePlaylists } from "./Playlists";

/** Everything that floats above the page for playlists: add a song, share a playlist, "saved" messages. */
export function PlaylistDialog() {
  return (
    <>
      <AddToDialog />
      <ShareDialog />
      <SavedNotice />
    </>
  );
}

/** After saving: where it went, with a way straight there. */
function SavedNotice() {
  const { notice, setNotice, openShare, adding, sharing } = usePlaylists();
  if (!notice || adding || sharing) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-60 z-[55] flex animate-fade-in justify-center px-4 sm:bottom-40">
      <div className="flex max-w-full items-center gap-3 rounded-full border border-amber/60 bg-night-2 py-2 pr-2 pl-4 text-sm text-paper shadow-[0_20px_60px_-20px_#000]">
        <span className="min-w-0 truncate">{notice.text}</span>
        <Link href={`/music/?list=${notice.id}`} onClick={() => setNotice(null)} className="shrink-0 rounded-full bg-amber px-3 py-1 font-medium text-night">
          Open
        </Link>
        <button type="button" onClick={() => openShare(notice.id)} className="shrink-0 cursor-pointer rounded-full border border-line px-3 py-1">
          Share
        </button>
        <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss" className="shrink-0 cursor-pointer px-1 text-lg leading-none text-faint">
          ×
        </button>
      </div>
    </div>
  );
}

function ShareDialog() {
  const { lists, sharing, openShare } = usePlaylists();
  const list = lists.find((p) => p.id === sharing);
  const [note, setNote] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const [canNative, setCanNative] = useState(false);

  useEffect(() => {
    if (!sharing) return;
    setNote("");
    setCanNative(typeof navigator.share === "function");
    const before = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => document.querySelector<HTMLElement>("[data-share-copy]")?.focus(), 30);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openShare(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      before?.focus?.();
    };
  }, [sharing, openShare]);

  if (!list) return null;
  const url = playlistLink(list);
  const text = `Listen to my playlist “${list.name}” on Sukoonless`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setNote("Link copied. Paste it anywhere.");
    } catch {
      field.current?.select();
      setNote("Select the link above and copy it.");
    }
  };

  return (
    <div className="fixed inset-0 z-[66] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:px-4" onMouseDown={(e) => e.target === e.currentTarget && openShare(null)}>
      <div role="dialog" aria-modal="true" aria-label={`Share ${list.name}`} className="w-full max-w-sm animate-fade-in rounded-t-3xl border border-line bg-night-2 p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Share playlist</p>
            <p className="mt-1 truncate font-serif text-xl text-paper">{list.name}</p>
          </div>
          <button type="button" onClick={() => openShare(null)} aria-label="Close" className="cursor-pointer rounded-full px-2 text-xl leading-none text-muted hover:text-paper">
            ×
          </button>
        </div>
        {list.ids.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Add a song first, then share it.</p>
        ) : (
          <>
            <input ref={field} readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Playlist link" className="mt-4 w-full rounded-full border border-line bg-transparent px-4 py-2 text-xs text-muted" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" data-share-copy onClick={copy} className="cursor-pointer rounded-full bg-amber px-4 py-2 text-sm font-medium text-night">
                Copy link
              </button>
              <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} target="_blank" rel="noreferrer" className="btn-ghost">
                WhatsApp
              </a>
              {canNative && (
                <button type="button" onClick={() => navigator.share({ title: list.name, text, url }).catch(() => {})} className="btn-ghost">
                  More…
                </button>
              )}
            </div>
            <p className="mt-3 text-xs text-faint">
              Whoever opens the link can play it and save a copy.{list.ids.length > 100 ? " It carries the first 100 songs." : ""}
            </p>
          </>
        )}
        <p role="status" aria-live="polite" className="min-h-4 pt-1 text-xs text-amber">
          {note}
        </p>
      </div>
    </div>
  );
}

/** One window for everything you can do with a song: play it next, queue it, or file it in a playlist. */
function AddToDialog() {
  const { adding: song, openAdd, lists, toggle, create, openShare, setNotice } = usePlaylists();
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
              <li key={p.id} className="flex items-center gap-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={has}
                  onClick={() => {
                    toggle(p.id, song.id);
                    setNotice(has ? null : { id: p.id, text: `Added to “${p.name}”` });
                  }}
                  className={`${row} min-w-0 flex-1`}
                >
                  <span aria-hidden className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-xs ${has ? "border-amber bg-amber text-night" : "border-line"}`}>
                    {has ? "✓" : ""}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.name}</span>
                  <span className="text-xs text-faint tabular-nums">{p.ids.length}</span>
                </button>
                <Link href={`/music/?list=${p.id}`} onClick={() => openAdd(null)} aria-label={`Open ${p.name}`} className="shrink-0 rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:text-paper">
                  Open
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    openAdd(null);
                    openShare(p.id);
                  }}
                  aria-label={`Share ${p.name}`}
                  className="shrink-0 cursor-pointer rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:text-paper"
                >
                  Share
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
            const id = create(name, [song.id]);
            setNote(`Added to “${name.trim()}”. Tap Open or Share beside it.`);
            setNotice({ id, text: `Added to “${name.trim()}”` });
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
