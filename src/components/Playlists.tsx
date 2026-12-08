"use client";

/**
 * Listeners' own playlists. No account: they live in this browser, and a playlist can be
 * passed to someone else as a link that carries its name and song list.
 */
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Song } from "@/lib/types";
import { KEYS, loadLocal, saveLocal } from "@/lib/store";

export interface Playlist {
  id: string;
  name: string;
  ids: string[];
  created: number;
}

export const NAME_MAX = 60;
export const LIST_MAX = 300;

interface Ctx {
  lists: Playlist[];
  /** Makes a playlist and returns its id. */
  create: (name: string, ids?: string[]) => string;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  /** Adds the song, or takes it out if it is already there. */
  toggle: (id: string, songId: string) => void;
  move: (id: string, from: number, by: -1 | 1) => void;
  /** The song the "Add to…" window is open for. */
  adding: Song | null;
  openAdd: (song: Song | null) => void;
  /** The playlist whose share window is open. */
  sharing: string | null;
  openShare: (id: string | null) => void;
  /** "Saved to …" message with Open and Share. */
  notice: { id: string; text: string } | null;
  setNotice: (n: { id: string; text: string } | null) => void;
}

const Context = createContext<Ctx | null>(null);
export const usePlaylists = () => {
  const c = useContext(Context);
  if (!c) throw new Error("usePlaylists outside PlaylistsProvider");
  return c;
};

/** A link that carries the playlist's name and songs; whoever opens it can play and keep it. */
export const playlistLink = (p: Playlist) => `${window.location.origin}/music/?share=${encodeURIComponent(p.name)}&ids=${encodeURIComponent(p.ids.slice(0, 100).join(","))}`;

/** Sets saved from "Songs for this hour" used to live on their own; they are playlists now. */
function adoptHourSets(lists: Playlist[]): Playlist[] {
  const sets = loadLocal<{ id: string; name: string; at: number; ids: string[] }[]>(KEYS.hourSets, []);
  if (!Array.isArray(sets) || !sets.length) return lists;
  const moved = sets
    .filter((s) => s && Array.isArray(s.ids))
    .map((s) => ({ id: `pl-set-${s.id}`, name: `${s.name} · ${new Date(s.at).toLocaleDateString([], { day: "numeric", month: "short" })}`, ids: s.ids, created: s.at }))
    .filter((s) => !lists.some((p) => p.id === s.id));
  const next = [...lists, ...moved];
  saveLocal(KEYS.playlists, next);
  saveLocal(KEYS.hourSets, null);
  return next;
}

const clean = (name: string) => name.replace(/\s+/g, " ").trim().slice(0, NAME_MAX) || "My playlist";

export function PlaylistsProvider({ children }: { children: React.ReactNode }) {
  const [lists, setLists] = useState<Playlist[]>([]);
  const [adding, setAdding] = useState<Song | null>(null);
  const [sharing, setSharing] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ id: string; text: string } | null>(null);
  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 9000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const read = () => {
      const saved = loadLocal<Playlist[]>(KEYS.playlists, []);
      setLists(adoptHourSets(Array.isArray(saved) ? saved.filter((p) => p && typeof p.id === "string" && Array.isArray(p.ids)) : []));
    };
    read();
    // Another tab changed them.
    const onStorage = (e: StorageEvent) => e.key === KEYS.playlists && read();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const change = useCallback((fn: (prev: Playlist[]) => Playlist[]) => {
    setLists((prev) => {
      const next = fn(prev);
      saveLocal(KEYS.playlists, next);
      return next;
    });
  }, []);

  const create = useCallback(
    (name: string, ids: string[] = []) => {
      const id = `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
      change((prev) => [{ id, name: clean(name), ids: [...new Set(ids)].slice(0, LIST_MAX), created: Date.now() }, ...prev]);
      return id;
    },
    [change],
  );
  const edit = useCallback((id: string, fn: (p: Playlist) => Playlist) => change((prev) => prev.map((p) => (p.id === id ? fn(p) : p))), [change]);

  const value: Ctx = {
    lists,
    create,
    rename: (id, name) => edit(id, (p) => ({ ...p, name: clean(name) })),
    remove: (id) => change((prev) => prev.filter((p) => p.id !== id)),
    toggle: (id, songId) => edit(id, (p) => ({ ...p, ids: p.ids.includes(songId) ? p.ids.filter((x) => x !== songId) : [...p.ids, songId].slice(0, LIST_MAX) })),
    move: (id, from, by) =>
      edit(id, (p) => {
        const to = from + by;
        if (to < 0 || to >= p.ids.length) return p;
        const ids = p.ids.slice();
        [ids[from], ids[to]] = [ids[to], ids[from]];
        return { ...p, ids };
      }),
    adding,
    openAdd: setAdding,
    sharing,
    openShare: setSharing,
    notice,
    setNotice,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

/** The "+" beside a song. */
export function AddButton({ song, className = "" }: { song: Song; className?: string }) {
  const { openAdd } = usePlaylists();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        openAdd(song);
      }}
      aria-haspopup="dialog"
      aria-label={`Add ${song.title} to a playlist or the queue`}
      title="Add to playlist or queue"
      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-paper ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <path d="M12 5v14M5 12h14" />
      </svg>
    </button>
  );
}
