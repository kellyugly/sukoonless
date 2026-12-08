"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Song } from "@/lib/types";
import { SongRow } from "./Cards";
import { usePlayer } from "./Player";
import { LIST_MAX, NAME_MAX, usePlaylists } from "./Playlists";

const pick = (songs: Song[], ids: string[]) => {
  const byId = new Map(songs.map((s) => [s.id, s]));
  return ids.map((id) => byId.get(id)).filter((s): s is Song => !!s);
};

const input = "min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 py-2 text-base text-paper placeholder:text-faint sm:text-sm";
const primary = "cursor-pointer rounded-full bg-amber px-4 py-2 text-sm font-medium text-night disabled:cursor-default disabled:opacity-40";

/** Saved songs and your own playlists, side by side. */
export function MyMusic({ songs }: { songs: Song[] }) {
  const { favs, playAll } = usePlayer();
  const { lists, create } = usePlaylists();
  const router = useRouter();
  const [name, setName] = useState("");
  const cards = [
    { id: "saved", href: "/music/?shelf=saved", name: "Saved songs", set: pick(songs, favs), hint: "Everything you gave a heart" },
    ...lists.map((p) => ({ id: p.id, href: `/music/?list=${p.id}`, name: p.name, set: pick(songs, p.ids), hint: "" })),
  ];

  return (
    <section aria-label="My music" className="mt-8">
      <h2 className="font-serif text-3xl text-paper">My music</h2>
      <p className="mt-1 text-sm text-muted">Kept on this device, no account needed. Tap + on any song to add it to a playlist.</p>
      <form
        className="mt-4 flex max-w-md gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const id = create(name);
          setName("");
          router.push(`/music/?list=${id}`, { scroll: false });
        }}
      >
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} placeholder="Name a new playlist" aria-label="Name a new playlist" className={input} />
        <button type="submit" disabled={!name.trim()} className={primary}>
          Create
        </button>
      </form>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.id} className="card relative flex items-center gap-3 p-4 hover:!border-amber/50">
            <Link href={c.href} scroll={false} className="min-w-0 flex-1 after:absolute after:inset-0">
              <span className="block truncate font-serif text-lg text-paper">{c.name}</span>
              <span className="block truncate text-xs text-muted">
                {c.set.length} song{c.set.length === 1 ? "" : "s"}
                {c.set.length ? ` · ${c.set.slice(0, 3).map((s) => s.title).join(", ")}` : c.hint ? ` · ${c.hint}` : ""}
              </span>
            </Link>
            <button type="button" onClick={() => playAll(c.set)} disabled={!c.set.length} aria-label={`Play ${c.name}`} className="relative z-10 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-amber text-night disabled:cursor-default disabled:opacity-30">
              ▶
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One of your playlists: play, rename, reorder, share or delete it. */
export function PlaylistView({ songs, id }: { songs: Song[]; id: string }) {
  const { lists, rename, remove, toggle, move } = usePlaylists();
  const { playAll } = usePlayer();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState("");
  const list = lists.find((p) => p.id === id);
  const set = useMemo(() => pick(songs, list?.ids ?? []), [songs, list]);

  if (!list)
    return (
      <div className="card mt-8 p-8 text-center text-sm text-muted">
        <p>That playlist isn&apos;t on this device.</p>
        <Link href="/music/?shelf=mine" scroll={false} className="btn-ghost mt-4">
          My music
        </Link>
      </div>
    );

  const share = async () => {
    const url = `${window.location.origin}/music/?share=${encodeURIComponent(list.name)}&ids=${encodeURIComponent(list.ids.slice(0, 100).join(","))}`;
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title: list.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setNote(list.ids.length > 100 ? "Link copied (first 100 songs)." : "Link copied. Anyone who opens it can play and keep this playlist.");
      }
    } catch {
      setNote(url);
    }
  };

  return (
    <section aria-label={list.name} className="mt-8">
      <Link href="/music/?shelf=mine" scroll={false} className="text-sm text-muted hover:text-amber">
        ← My music
      </Link>
      {editing ? (
        <form
          className="mt-3 flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            rename(list.id, name);
            setEditing(false);
          }}
        >
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={NAME_MAX} aria-label="Playlist name" className={input} />
          <button type="submit" className={primary}>
            Save
          </button>
          <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <h2 className="mt-3 font-serif text-3xl break-words text-paper">
          {list.name} <span className="text-base text-faint tabular-nums">{set.length}</span>
        </h2>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn-jazz !py-2" onClick={() => playAll(set)} disabled={!set.length}>
          ▶ Play all
        </button>
        <button type="button" className="btn-ghost" onClick={() => playAll(set, { shuffle: true })} disabled={!set.length}>
          Shuffle
        </button>
        <button type="button" className="btn-ghost" onClick={share} disabled={!set.length}>
          Share
        </button>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            setName(list.name);
            setEditing(true);
          }}
        >
          Rename
        </button>
        {confirm ? (
          <>
            <button
              type="button"
              className="cursor-pointer rounded-full border border-amber px-4 py-2 text-sm text-amber"
              onClick={() => {
                remove(list.id);
                router.push("/music/?shelf=mine", { scroll: false });
              }}
            >
              Yes, delete it
            </button>
            <button type="button" className="btn-ghost" onClick={() => setConfirm(false)}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className="btn-ghost" onClick={() => setConfirm(true)}>
            Delete
          </button>
        )}
      </div>
      <p role="status" aria-live="polite" className="min-h-5 pt-1 text-xs break-all text-amber">
        {note}
      </p>
      {set.length === 0 ? (
        <div className="card p-8 text-center text-sm text-muted">Nothing in here yet. Open a collection above, or search, and tap + on any song.</div>
      ) : (
        <ol className="card divide-y divide-line/50 p-2">
          {set.map((s, i) => {
            const at = list.ids.indexOf(s.id);
            const arrow = "cursor-pointer px-1 text-xs leading-none text-faint hover:text-paper disabled:cursor-default disabled:opacity-25";
            return (
              <li key={s.id} className="flex items-center">
                <ul className="min-w-0 flex-1">
                  <SongRow song={s} queue={set} n={i + 1} wrapOnPhone />
                </ul>
                <span className="flex flex-col">
                  <button type="button" className={arrow} onClick={() => move(list.id, at, -1)} disabled={at === 0} aria-label={`Move ${s.title} up`}>
                    ▲
                  </button>
                  <button type="button" className={arrow} onClick={() => move(list.id, at, 1)} disabled={at === list.ids.length - 1} aria-label={`Move ${s.title} down`}>
                    ▼
                  </button>
                </span>
                <button type="button" onClick={() => toggle(list.id, s.id)} aria-label={`Remove ${s.title} from this playlist`} className="cursor-pointer px-2 text-lg leading-none text-faint hover:text-paper">
                  ×
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

/** A playlist someone sent you: listen, and keep a copy if you like it. */
export function SharedPlaylist({ songs, name, ids }: { songs: Song[]; name: string; ids: string }) {
  const { create } = usePlaylists();
  const { playAll } = usePlayer();
  const router = useRouter();
  const set = useMemo(() => pick(songs, [...new Set(ids.split(",").slice(0, LIST_MAX))]), [songs, ids]);
  const title = name.slice(0, NAME_MAX) || "A playlist";

  return (
    <section aria-label={`Shared playlist ${title}`} className="mt-8">
      <p className="eyebrow">Someone shared a playlist with you</p>
      <h2 className="mt-2 font-serif text-3xl break-words text-paper">
        {title} <span className="text-base text-faint tabular-nums">{set.length}</span>
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-jazz !py-2" onClick={() => playAll(set)} disabled={!set.length}>
          ▶ Play all
        </button>
        <button type="button" className="btn-ghost" disabled={!set.length} onClick={() => router.push(`/music/?list=${create(title, set.map((s) => s.id))}`, { scroll: false })}>
          Save to my playlists
        </button>
      </div>
      {set.length === 0 ? (
        <div className="card mt-5 p-8 text-center text-sm text-muted">This link has no songs we can find.</div>
      ) : (
        <ol className="card mt-5 divide-y divide-line/50 p-2">
          {set.map((s, i) => (
            <SongRow key={s.id} song={s} queue={set} n={i + 1} wrapOnPhone />
          ))}
        </ol>
      )}
    </section>
  );
}
