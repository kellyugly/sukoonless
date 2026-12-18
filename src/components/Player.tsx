"use client";

/**
 * One global "turntable": a YouTube IFrame API player that lives in the root
 * layout, so music keeps playing while you move between pages, and the queue
 * plays straight through (ended -> next). Labels that block playback inside
 * other sites raise an error; we say so plainly, offer YouTube, and move on.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Song } from "@/lib/types";
import { shuffle, ytThumb, ytWatch } from "@/lib/media";
import { isTv, useTv } from "@/lib/tv";
import { AddButton } from "./Playlists";
import { StoryButton } from "./StoryShare";
import { openAmbience } from "./AmbienceMixer";
import { UpNext } from "./UpNext";
import { Vinyl } from "./Cat";
import { LofiScene } from "./LofiScene";
import { usePrefs } from "./Prefs";
import { KEYS, loadLocal, saveLocal } from "@/lib/store";

type Status = "idle" | "loading" | "playing" | "paused" | "blocked";
/** Sleep timer: stop at a clock time, or at the end of the current song. */
type Sleep = { kind: "time"; endAt: number; mins: number } | { kind: "song" } | null;
const RECENT_MAX = 20;
const FADE_SECONDS = 10;

interface PlayerCtx {
  current: Song | null;
  status: Status;
  queue: Song[];
  index: number;
  blocked: Set<string>;
  play: (song: Song, queue?: Song[]) => void;
  playAll: (songs: Song[], opts?: { shuffle?: boolean }) => void;
  /** Slot a song in straight after the one playing. */
  playNext: (song: Song) => void;
  /** Put a song at the end of the queue. */
  addToQueue: (song: Song) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  close: () => void;
  /** Saved (hearted) song ids, newest first. */
  favs: string[];
  isFav: (id: string) => boolean;
  toggleFav: (id: string) => void;
  /** Last 20 songs played, newest first. */
  recentIds: string[];
  /** Start the sleep timer from elsewhere (e.g. the Tonight mix). */
  startSleep: (mins: number) => void;
}

const Ctx = createContext<PlayerCtx | null>(null);
export const usePlayer = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePlayer outside PlayerProvider");
  return c;
};

/* ---- YouTube IFrame API (loaded once, only after the first play) ---- */

// Minimal typing for the bits of the IFrame API we use.
interface YTPlayer {
  loadVideoById(id: string): void;
  playVideo(): void;
  pauseVideo(): void;
  getCurrentTime(): number;
  getDuration(): number;
  seekTo(s: number, allowSeekAhead: boolean): void;
  setVolume(v: number): void;
  destroy(): void;
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: Record<string, unknown>) => YTPlayer;
}
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YTNamespace> | null = null;
function loadApi(): Promise<YTNamespace> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPromise;
}

/** Playable-here songs first, then the rest, so autoplay rarely stalls. */
function orderForAutoplay(songs: Song[]) {
  return [...songs.filter((s) => s.embedOk), ...songs.filter((s) => !s.embedOk)];
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  // In the Android app: tell it when music plays, so it can keep going with the screen off.
  useEffect(() => {
    (window as unknown as { __sukoonPlaying?: boolean }).__sukoonPlaying = status === "playing";
    (window as unknown as { SukoonAndroid?: { setPlaying: (on: boolean) => void } }).SukoonAndroid?.setPlaying(status === "playing");
  }, [status]);
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);
  const [minimised, setMinimised] = useState(false);
  // Where we are in the song, for the seek bar and the time.
  const [clock, setClock] = useState({ t: 0, d: 0 });
  // After the last song: start over ("all"), repeat this song ("one"), or stop ("off").
  const [repeat, setRepeat] = useState<"all" | "one" | "off">("all");
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;
  // The full-screen "Now Playing" view: it opens by itself on a TV, and with a tap elsewhere.
  const tv = useTv();
  const [tvOpen, setTvOpen] = useState(false);
  const tvOpenRef = useRef(false);
  tvOpenRef.current = tvOpen;
  const openTv = useCallback(() => {
    if (tvOpenRef.current) return;
    tvOpenRef.current = true;
    // One history step, so the remote's Back button closes this view instead of leaving the page.
    window.history.pushState({ sukoonTv: true }, "");
    setTvOpen(true);
  }, []);
  const closeTv = useCallback(() => {
    if (window.history.state?.sukoonTv) window.history.back();
    else setTvOpen(false);
  }, []);
  useEffect(() => {
    if (!tvOpen) return;
    const shut = () => setTvOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeTv();
    window.addEventListener("popstate", shut);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focus = window.setTimeout(() => document.querySelector<HTMLElement>("[data-tv-play]")?.focus(), 80);
    return () => {
      window.removeEventListener("popstate", shut);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      window.clearTimeout(focus);
    };
  }, [tvOpen, closeTv]);
  const { t } = usePrefs();

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  const stateRef = useRef({ queue, index, blocked });
  stateRef.current = { queue, index, blocked };
  const skipTimer = useRef<number | null>(null);

  const current = queue[index] ?? null;
  // Tell the visitor log which song started (see the Tracker), once per song.
  const trackedSong = useRef("");
  useEffect(() => {
    if (status === "playing" && current && trackedSong.current !== current.id) {
      trackedSong.current = current.id;
      window.dispatchEvent(new CustomEvent("sukoon:track", { detail: { ev: "play", song: `${current.title} · ${current.artist}`, songId: current.id } }));
    }
  }, [status, current]);

  /* ---- online / offline ---- */
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  /* ---- remembered on this device only (localStorage) ---- */
  const [favs, setFavs] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [resume, setResume] = useState<{ song: Song; t: number } | null>(null);
  const seekRef = useRef<number | null>(null);

  useEffect(() => {
    setFavs(loadLocal<string[]>(KEYS.favs, []));
    setRecentIds(loadLocal<string[]>(KEYS.recent, []));
    const r = loadLocal<{ song: Song; t: number } | null>(KEYS.resume, null);
    if (r?.song?.youtubeId) setResume(r);
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev];
      saveLocal(KEYS.favs, next);
      return next;
    });
  }, []);

  // Every song that starts goes to the front of "recently played".
  useEffect(() => {
    if (!current) return;
    setResume(null);
    setRecentIds((prev) => {
      const next = [current.id, ...prev.filter((x) => x !== current.id)].slice(0, RECENT_MAX);
      saveLocal(KEYS.recent, next);
      return next;
    });
  }, [current]);

  /* ---- bedside mode: screen kept awake (Screen Wake Lock API) ---- */
  const [bedside, setBedside] = useState(false);
  const [wakeOk, setWakeOk] = useState(true);
  const wakeRef = useRef<{ release: () => Promise<void> } | null>(null);
  const sleptRef = useRef(false); // the sleep timer ran out: let the screen rest
  const releaseWake = useCallback(() => {
    wakeRef.current?.release().catch(() => {});
    wakeRef.current = null;
  }, []);
  const requestWake = useCallback(async () => {
    const wl = (navigator as Navigator & { wakeLock?: { request: (t: "screen") => Promise<{ release: () => Promise<void> }> } }).wakeLock;
    if (!wl) return setWakeOk(false);
    if (sleptRef.current) return;
    try {
      wakeRef.current = await wl.request("screen");
      setWakeOk(true);
    } catch {
      setWakeOk(false);
    }
  }, []);
  useEffect(() => {
    if (!bedside) return;
    sleptRef.current = false;
    requestWake();
    // The browser drops the lock when the tab is hidden; ask again when it's back.
    const onVis = () => document.visibilityState === "visible" && requestWake();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      releaseWake();
    };
  }, [bedside, requestWake, releaseWake]);
  const sleptNow = useCallback(() => {
    sleptRef.current = true;
    releaseWake();
  }, [releaseWake]);
  const sleptNowRef = useRef(sleptNow);
  sleptNowRef.current = sleptNow;

  /* ---- sleep timer ---- */
  const [sleep, setSleep] = useState<Sleep>(null);
  const sleepRef = useRef<Sleep>(null);
  sleepRef.current = sleep;
  const [, setTick] = useState(0);
  const endSleep = useCallback((pause: boolean) => {
    const p = playerRef.current;
    if (pause) {
      p?.pauseVideo();
      sleptNow();
      // the background sounds fade out with the music
      window.dispatchEvent(new Event("sukoon:sleep-ended"));
    }
    window.setTimeout(() => p?.setVolume(100), pause ? 600 : 0);
    setSleep(null);
  }, [sleptNow]);
  useEffect(() => {
    if (!sleep) return;
    const id = window.setInterval(() => {
      setTick((x) => x + 1);
      const p = playerRef.current;
      let remaining = Infinity;
      if (sleep.kind === "time") remaining = (sleep.endAt - Date.now()) / 1000;
      else if (p && readyRef.current) {
        const d = p.getDuration?.() || 0;
        if (d) remaining = d - p.getCurrentTime();
      }
      if (remaining <= 0.4) return endSleep(true);
      if (p && readyRef.current && remaining <= FADE_SECONDS) p.setVolume(Math.max(0, Math.round((remaining / FADE_SECONDS) * 100)));
    }, 250);
    return () => window.clearInterval(id);
  }, [sleep, endSleep]);

  const advance = useCallback((dir: 1 | -1) => {
    const { queue: q, index: i, blocked: b } = stateRef.current;
    if (!q.length) return;
    for (let step = 1; step <= q.length; step++) {
      const n = (i + dir * step + q.length) % q.length;
      if (!b.has(q[n].youtubeId ?? "")) {
        setIndex(n);
        return;
      }
    }
    setStatus("blocked");
  }, []);

  // Create the player lazily, then load whatever is current.
  useEffect(() => {
    if (!current?.youtubeId) return;
    if (skipTimer.current) window.clearTimeout(skipTimer.current);
    const id = current.youtubeId;
    setStatus("loading");
    setProgress(0);

    if (playerRef.current && readyRef.current) {
      playerRef.current.loadVideoById(id);
      return;
    }
    pendingRef.current = id;
    if (playerRef.current) return; // being created; onReady will pick up pending id

    loadApi().then((YT) => {
      if (playerRef.current || !hostRef.current) return;
      const el = document.createElement("div");
      hostRef.current.appendChild(el);
      playerRef.current = new YT.Player(el, {
        width: "100%",
        height: "100%",
        videoId: pendingRef.current ?? id,
        host: "https://www.youtube.com",
        playerVars: {
          autoplay: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e: { target: YTPlayer }) => {
            readyRef.current = true;
            const want = pendingRef.current;
            pendingRef.current = null;
            if (want && want !== id) e.target.loadVideoById(want);
            else e.target.playVideo();
          },
          onStateChange: (e: { data: number }) => {
            if (e.data === 1) {
              setStatus("playing");
              // Resuming a returning visitor's song: jump to where they were.
              const at = seekRef.current;
              seekRef.current = null;
              if (at && at > 3) playerRef.current?.seekTo(at, true);
            } else if (e.data === 2) setStatus("paused");
            else if (e.data === 3) setStatus("loading");
            else if (e.data === 0) {
              if (sleepRef.current?.kind === "song") {
                setStatus("paused");
                setSleep(null);
                sleptNowRef.current();
                window.dispatchEvent(new Event("sukoon:sleep-ended"));
                window.setTimeout(() => playerRef.current?.setVolume(100), 600);
              } else if (repeatRef.current === "one") {
                playerRef.current?.seekTo(0, true);
                playerRef.current?.playVideo();
              } else if (repeatRef.current === "off" && stateRef.current.index >= stateRef.current.queue.length - 1) {
                setStatus("paused");
              } else advance(1);
            }
          },
          onError: () => {
            const cur = stateRef.current.queue[stateRef.current.index];
            if (!cur?.youtubeId) return;
            const nb = new Set(stateRef.current.blocked);
            nb.add(cur.youtubeId);
            setBlocked(nb);
            stateRef.current.blocked = nb;
            setStatus("blocked");
            if (stateRef.current.queue.length > 1) {
              skipTimer.current = window.setTimeout(() => advance(1), 3500);
            }
          },
        },
      });
    });
  }, [current?.youtubeId, current, advance]);

  // Progress line.
  useEffect(() => {
    if (status !== "playing") return;
    const t = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const d = p.getDuration?.() || 0;
      const at = p.getCurrentTime();
      setProgress(d ? (at / d) * 100 : 0);
      setClock({ t: at, d });
      // Remember the song and the spot, for "pick up where you left off".
      const { queue: q, index: i } = stateRef.current;
      const song = q[i];
      if (song) saveLocal(KEYS.resume, { song, t: Math.floor(at) });
    }, 1000);
    return () => window.clearInterval(t);
  }, [status]);

  // A song played on its own gets company: similar songs line up after it, so Next, Previous and Shuffle work.
  const extendRelated = useCallback(async (song: Song) => {
    try {
      const res = await fetch("/search.json");
      const all: Song[] = (await res.json()).songs;
      const score = (s: Song) => (s.artist === song.artist ? 5 : 0) + (s.cokeStyle && s.cokeStyle === song.cokeStyle ? 3 : 0) + (s.genre === song.genre ? 2 : 0) + s.moods.filter((m) => song.moods.includes(m)).length;
      const more = shuffle(all.filter((s) => s.id !== song.id && s.youtubeId && s.embedOk && s.lang === song.lang))
        .sort((a, b) => score(b) - score(a))
        .slice(0, 25);
      setQueue((q) => (q.length === 1 && q[0].id === song.id ? [q[0], ...shuffle(more)] : q));
    } catch {
      /* offline: it plays on its own */
    }
  }, []);

  const play = useCallback((song: Song, list?: Song[]) => {
    const q = list && list.length ? list : [song];
    if (q.length === 1) void extendRelated(song);
    const i = Math.max(0, q.findIndex((s) => s.id === song.id));
    setQueue(q);
    setIndex(i);
    setMinimised(false);
    if (isTv()) openTv();
    if (stateRef.current.queue[stateRef.current.index]?.id === song.id && playerRef.current && readyRef.current) {
      playerRef.current.seekTo(0, true);
      playerRef.current.playVideo();
    }
  }, [openTv, extendRelated]);

  const playAll = useCallback(
    (songs: Song[], opts?: { shuffle?: boolean }) => {
      const base = opts?.shuffle ? shuffle(songs) : songs;
      const q = orderForAutoplay(base).filter((s) => s.youtubeId);
      if (q.length) play(q[0], q);
    },
    [play],
  );

  const toggle = useCallback(() => {
    const p = playerRef.current;
    if (!p) return;
    if (status === "playing") p.pauseVideo();
    else p.playVideo();
  }, [status]);

  const close = useCallback(() => {
    playerRef.current?.pauseVideo();
    setQueue([]);
    setIndex(0);
    setStatus("idle");
  }, []);

  // Play / pause / skip buttons on a remote or keyboard. The TV app forwards them as "sukoon:media".
  const mediaRef = useRef<(what: string) => void>(() => {});
  const resumeRef = useRef<() => void>(() => {});
  mediaRef.current = (what: string) => {
    const p = playerRef.current;
    if (!current) {
      // Nothing playing yet: the play button picks up where the listener left off.
      if (what === "play" || what === "toggle") resumeRef.current();
      return;
    }
    if (what === "next") advance(1);
    else if (what === "prev") advance(-1);
    else if (what === "play") p?.playVideo();
    else if (what === "pause") p?.pauseVideo();
    else toggle();
  };
  useEffect(() => {
    const names: Record<string, string> = { MediaPlayPause: "toggle", MediaPlay: "play", MediaPause: "pause", MediaStop: "pause", MediaTrackNext: "next", MediaTrackPrevious: "prev" };
    const onApp = (e: Event) => mediaRef.current(String((e as CustomEvent).detail));
    const onKey = (e: KeyboardEvent) => {
      if (!names[e.key]) return;
      e.preventDefault();
      mediaRef.current(names[e.key]);
    };
    window.addEventListener("sukoon:media", onApp);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("sukoon:media", onApp);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const [upNext, setUpNext] = useState(false);
  const closeUpNext = useCallback(() => setUpNext(false), []);
  // Queue edits keep the playing song where it is, so it never restarts.
  const insert = (song: Song, next: boolean) => {
    const { queue: q, index: i } = stateRef.current;
    if (!q.length) return play(song, [song]);
    const now = q[i];
    if (now?.id === song.id) return;
    const rest = q.filter((s) => s.id !== song.id);
    const at = rest.findIndex((s) => s.id === now?.id);
    rest.splice(next ? at + 1 : rest.length, 0, song);
    setQueue(rest.map((s) => (s.id === now?.id ? now : s)));
    setIndex(at);
  };
  const seek = (seconds: number) => {
    const d = clock.d || playerRef.current?.getDuration?.() || 0;
    const to = Math.max(0, Math.min(seconds, d || seconds));
    playerRef.current?.seekTo(to, true);
    setClock({ t: to, d });
    setProgress(d ? (to / d) * 100 : 0);
  };
  // Mix up what comes next; the song playing stays put.
  const shuffleUpNext = () => {
    const { queue: q, index: i } = stateRef.current;
    const head = q.slice(0, i + 1);
    setQueue([...head, ...shuffle(q.slice(i + 1))]);
  };
  const removeAt = (n: number) => {
    const { index: i } = stateRef.current;
    if (n === i) return;
    setQueue((q) => q.filter((_, k) => k !== n));
    if (n < i) setIndex(i - 1);
  };

  const value: PlayerCtx = {
    playNext: (song) => insert(song, true),
    addToQueue: (song) => insert(song, false),
    current,
    status,
    queue,
    index,
    blocked,
    play,
    playAll,
    toggle,
    next: () => advance(1),
    prev: () => advance(-1),
    close,
    favs,
    isFav: (id: string) => favs.includes(id),
    toggleFav,
    recentIds,
    startSleep: (mins: number) => setSleep({ kind: "time", endAt: Date.now() + mins * 60000, mins }),
  };

  // A returning visitor sees their last song waiting in the bar; nothing plays until they press play.
  const waiting = !current && resume ? resume : null;
  const resumePlay = () => {
    if (!resume) return;
    seekRef.current = resume.t;
    play(resume.song);
  };
  resumeRef.current = resumePlay;
  const dismissResume = () => {
    setResume(null);
    saveLocal(KEYS.resume, null);
  };
  const shown = current ?? waiting?.song ?? null;
  const visible = !!shown;
  const full = tvOpen && !!current;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const seekBar = (cls: string) => (
    <input
      type="range"
      min={0}
      max={Math.max(1, Math.floor(clock.d))}
      step={1}
      value={Math.min(Math.floor(clock.t), Math.max(1, Math.floor(clock.d)))}
      onChange={(e) => seek(Number(e.target.value))}
      disabled={!current || !clock.d}
      aria-label="Seek"
      aria-valuetext={`${mmss(clock.t)} of ${mmss(clock.d)}`}
      className={`seek cursor-pointer ${cls}`}
      style={{ ["--fill" as string]: `${progress}%` }}
    />
  );
  const OFFLINE = "No internet right now. The songs will wait; the lines and reads are still here.";
  const bedsideBtn = !waiting && current ? <BedsideButton onClick={() => setBedside(true)} /> : null;
  const sleepLabel =
    sleep?.kind === "time" ? `${Math.max(1, Math.ceil((sleep.endAt - Date.now()) / 60000))}m` : sleep?.kind === "song" ? "end of song" : "";

  return (
    <Ctx.Provider value={value}>
      {children}
      {visible && <div className="h-40 sm:h-32" aria-hidden />}
      {/* offline with nothing in the player: a slim, quiet strip in its place */}
      {offline && !visible && (
        <div role="status" className="above-tabs fixed inset-x-0 bottom-0 z-50 border-t border-line bg-night-2/95 px-5 py-3 text-center text-sm text-amber backdrop-blur-lg">
          {OFFLINE}
        </div>
      )}

      <div
        role={full ? "dialog" : "region"}
        aria-modal={full || undefined}
        aria-label={full ? "Now playing" : "Music player"}
        className={`above-tabs fixed inset-x-0 bottom-0 z-50 ${full ? "tv-full top-0" : `transition-transform duration-500 ${visible ? "translate-y-0" : "translate-y-[110%]"}`}`}
      >
        <div className="tv-panel relative isolate border-t border-line bg-night-2/95 shadow-[0_-20px_60px_-20px_#000] backdrop-blur-lg">
          {shown?.youtubeId && (
            // the cover, blurred, as the colour of the room
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ytThumb(shown.youtubeId, "mq")} alt="" className={`h-full w-full scale-125 object-cover ${full ? "opacity-60" : "opacity-50"} blur-3xl saturate-150 transition-opacity duration-700`} />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
            </div>
          )}
          {upNext && current && (
            <UpNext
              inside={full}
              onShuffle={shuffleUpNext}
              queue={queue}
              index={index}
              onJump={(n) => setIndex(n)}
              onRemove={removeAt}
              onClose={closeUpNext}
            />
          )}
          {/* progress */}
          <div className="seek-top absolute inset-x-0 -top-2 h-4">{seekBar("absolute inset-0 h-4 w-full")}</div>

          <div className="tv-row mx-auto flex max-w-page items-center gap-3 px-3 py-3 max-sm:flex-wrap max-sm:gap-y-2 sm:gap-5 sm:px-5">
            {/* the YouTube video itself (kept visible, as YouTube requires) */}
            <div
              className={`tv-video relative shrink-0 overflow-hidden rounded-lg bg-black ring-1 ring-line transition-all duration-300 ${
                minimised ? "h-[68px] w-[120px]" : "h-[84px] w-[150px] sm:h-[108px] sm:w-[192px]"
              }`}
            >
              <div ref={hostRef} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />
              {status === "blocked" && current?.youtubeId && (
                <div className="absolute inset-0">
                  <img src={ytThumb(current.youtubeId, "mq")} alt="" className="h-full w-full object-cover opacity-40" />
                </div>
              )}
              {waiting?.song.youtubeId && (
                <div className="absolute inset-0">
                  <img src={ytThumb(waiting.song.youtubeId, "mq")} alt="" className="h-full w-full object-cover opacity-60" />
                </div>
              )}
            </div>

            {full && (
              <div className="order-last flex w-full max-w-xl items-center gap-3 text-xs text-muted tabular-nums sm:order-none">
                <span className="w-10 text-right">{mmss(clock.t)}</span>
                {seekBar("h-6 min-w-0 flex-1")}
                <span className="w-10">{mmss(clock.d)}</span>
              </div>
            )}
            <div className="tv-info min-w-0 flex-1">
              {offline ? (
                <p className="text-xs leading-snug text-amber" role="status">
                  {OFFLINE}
                </p>
              ) : waiting ? (
                <p className="eyebrow flex items-center gap-2 !text-[0.62rem]">
                  <Vinyl className="h-3.5 w-3.5" /> Pick up where you left off
                </p>
              ) : status === "blocked" ? (
                <p className="text-xs leading-snug text-amber">
                  This label only lets it play on YouTube.{" "}
                  {queue.length > 1 ? "Skipping to the next one…" : ""}
                </p>
              ) : (
                <p className="eyebrow flex items-center gap-2 !text-[0.62rem]">
                  <Vinyl className="h-3.5 w-3.5" spinning={status === "playing"} />
                  {status === "playing" ? t("player.now") : status === "loading" ? t("player.loading") : t("player.paused")}
                  <span className="text-faint normal-case tracking-normal">· {index + 1}/{queue.length}</span>
                </p>
              )}
              <p aria-live="polite" className="tv-title mt-1 truncate font-serif text-lg text-paper sm:text-xl">{shown?.title}</p>
              <p className="tv-artist truncate text-xs text-muted sm:text-sm">
                {shown?.artist} · {shown?.album}
              </p>
              {full && shown && !waiting && <StoryButton song={shown} className="tv-share mt-3" />}
            </div>

            <div className="tv-controls flex shrink-0 items-center gap-1 max-sm:order-last max-sm:w-full max-sm:justify-center sm:gap-2">
              {/* phones: the controls get a row of their own, so the song name keeps its room */}
              <span className="contents sm:hidden">
                {shown && <FavButton song={shown} />}
                {shown && !waiting && <AddButton song={shown} />}
                {!waiting && <SleepMenu sleep={sleep} label={sleepLabel} onPick={setSleep} onOff={() => endSleep(false)} align="left" />}
                {bedsideBtn}
              </span>
              <span className="hidden sm:contents">
                {shown && <FavButton song={shown} />}
                {shown && !waiting && <AddButton song={shown} />}
                {!waiting && <SleepMenu sleep={sleep} label={sleepLabel} onPick={setSleep} onOff={() => endSleep(false)} />}
                {!tv && bedsideBtn}
              </span>
              <span className={waiting ? "hidden sm:contents" : "contents"}>
                <IconBtn label="Previous" onClick={() => advance(-1)}>
                  <path d="M6 4v16M20 5 9 12l11 7z" />
                </IconBtn>
              </span>
              <button
                type="button"
                data-tv-play
                onClick={waiting ? resumePlay : toggle}
                aria-label={waiting ? `Resume ${waiting.song.title}` : status === "playing" ? "Pause" : "Play"}
                className="group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-amber text-night shadow-[0_0_30px_-6px_#d49a6a] transition-transform hover:scale-105"
              >
                <CatEars />
                {status === "playing" ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden><path d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5c.6-.4.6-1.2 0-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5Z" /></svg>
                )}
              </button>
              <span className={waiting ? "hidden sm:contents" : "contents"}>
                <IconBtn label="Next" onClick={() => advance(1)}>
                  <path d="M18 4v16M4 5l11 7-11 7z" />
                </IconBtn>
              </span>
              {current && !full && queue.length > 1 && (
                <button
                  type="button"
                  onClick={() => setUpNext((o) => !o)}
                  aria-haspopup="dialog"
                  aria-expanded={upNext}
                  aria-label="Show up next"
                  title="Up next"
                  className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/5 ${upNext ? "text-amber" : "text-muted hover:text-paper"}`}
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                    <path d="M4 7h11M4 12h11M4 17h7M18 14v7M18 14l3 2" />
                  </svg>
                </button>
              )}
            </div>

            {full && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRepeat((r) => (r === "all" ? "one" : r === "one" ? "off" : "all"))}
                  aria-label={`Repeat: ${repeat === "all" ? "all songs" : repeat === "one" ? "this song" : "off"}. Press to change`}
                  className={`flex h-10 cursor-pointer items-center gap-1 rounded-full px-3 text-xs hover:bg-white/5 ${repeat === "off" ? "text-muted" : "text-amber"}`}
                >
                  Repeat {repeat === "all" ? "all" : repeat === "one" ? "one" : "off"}
                </button>
                <button type="button" onClick={shuffleUpNext} className="h-10 cursor-pointer rounded-full px-3 text-xs text-muted hover:bg-white/5 hover:text-paper">
                  Shuffle next
                </button>
              </div>
            )}
            {current && (
              <button type="button" onClick={openAmbience} aria-label="Background sounds: rain, waves, wind, fire" title="Background sounds" className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-white/5 hover:text-paper">
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.6 1A3.5 3.5 0 0 1 17 15zM8 18v2M12 18v3M16 18v2" />
                </svg>
              </button>
            )}
            {current && (
              <button type="button" onClick={full ? closeTv : openTv} aria-label={full ? "Minimise" : "Open full screen player"} className={`tv-min ${tv ? "btn-ghost shrink-0 whitespace-nowrap" : "flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-2 text-muted hover:bg-white/5 hover:text-paper"}`}>
                {tv ? (full ? "Browse more songs" : "Full screen") : full ? "Minimise ▾" : <span aria-hidden>⤢</span>}
              </button>
            )}
            {tv && !full && (
              <button type="button" onClick={waiting ? dismissResume : close} className="btn-ghost shrink-0" aria-label="Close player">
                ✕
              </button>
            )}
            <div className={`shrink-0 items-center gap-3 ${tv ? "hidden" : "hidden md:flex"}`}>
              {shown?.youtubeId && (
                <a href={ytWatch(shown.youtubeId)} target="_blank" rel="noreferrer" className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-paper">
                  YouTube ↗
                </a>
              )}
              <button type="button" onClick={() => setMinimised((m) => !m)} className="cursor-pointer text-xs text-muted hover:text-paper">
                {minimised ? "Bigger" : "Smaller"}
              </button>
              <button type="button" onClick={waiting ? dismissResume : close} className="cursor-pointer text-xs text-faint hover:text-paper" aria-label="Close player">
                ✕
              </button>
            </div>
            <button type="button" onClick={waiting ? dismissResume : close} className={`cursor-pointer px-1 text-xs text-faint hover:text-paper md:hidden ${full ? "hidden" : ""}`} aria-label="Close player">
              ✕
            </button>
          </div>
        </div>
      </div>

      {bedside && current && (
        <Bedside
          song={current}
          playing={status === "playing"}
          wakeOk={wakeOk}
          onPrev={() => advance(-1)}
          onToggle={toggle}
          onNext={() => advance(1)}
          onExit={() => setBedside(false)}
          sleepMenu={<SleepMenu sleep={sleep} label={sleepLabel} onPick={setSleep} onOff={() => endSleep(false)} />}
        />
      )}
    </Ctx.Provider>
  );
}

const BEDSIDE_NOTE_KEY = "sukoonless.bedsideNoteSeen";

function BedsideButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Bedside mode"
      title="Bedside mode"
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-paper"
    >
      <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
        <path d="M18 15.5A7.5 7.5 0 0 1 8.5 6a7.5 7.5 0 1 0 9.5 9.5Z" />
        <path d="M18 3.5v3M16.5 5h3" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/** Full-screen, dimmed bedside view: the cat by the window, the song, a big clock and the sleep timer. */
function Bedside({
  song,
  playing,
  wakeOk,
  onPrev,
  onToggle,
  onNext,
  onExit,
  sleepMenu,
}: {
  song: Song;
  playing: boolean;
  wakeOk: boolean;
  onPrev: () => void;
  onToggle: () => void;
  onNext: () => void;
  onExit: () => void;
  sleepMenu: React.ReactNode;
}) {
  const [now, setNow] = useState(() => new Date());
  const [controls, setControls] = useState(true);
  const [note, setNote] = useState(false);
  const hideRef = useRef<number | null>(null);
  const exitRef = useRef(onExit);
  exitRef.current = onExit;

  const reveal = useCallback(() => {
    setControls(true);
    if (hideRef.current) window.clearTimeout(hideRef.current);
    hideRef.current = window.setTimeout(() => setControls(false), 5000);
  }, []);

  useEffect(() => {
    reveal();
    const tick = window.setInterval(() => setNow(new Date()), 10000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && exitRef.current();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!loadLocal<boolean>(BEDSIDE_NOTE_KEY, false)) {
      setNote(true);
      saveLocal(BEDSIDE_NOTE_KEY, true);
    }
    return () => {
      window.clearInterval(tick);
      if (hideRef.current) window.clearTimeout(hideRef.current);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [reveal]);

  const parts = new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" }).formatToParts(now);
  const clock = parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
  const period = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
  const time = `${clock} ${period}`.trim();
  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <div role="dialog" aria-modal="true" aria-label="Bedside mode" className="fixed inset-0 z-[70] animate-fade-in bg-[#07080a] text-paper" onClick={reveal}>
      <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center gap-5 px-6 pt-10 pb-36 text-center">
        <p className="font-serif text-7xl leading-none tracking-tight whitespace-nowrap tabular-nums sm:text-8xl" aria-label={`The time is ${time}`}>
          {clock}
          {period && <span className="ml-2 align-top text-xl tracking-normal text-muted">{period}</span>}
        </p>
        <div className="w-full max-w-[13rem] overflow-hidden rounded-[1.5rem] border border-line sm:max-w-[15rem]">
          <LofiScene className="block w-full" spinning={playing} />
        </div>
        <div className="min-w-0">
          <p className="font-serif text-2xl leading-snug">{song.title}</p>
          <p className="mt-1 text-sm text-muted">{song.artist}</p>
        </div>
      </div>

      {/* the room, dimmed */}
      <div className="pointer-events-none absolute inset-0 bg-black/70" aria-hidden />

      {/* one note at a time, low down above the controls so it never covers the clock */}
      {(note || !wakeOk) && (
        <div className="absolute inset-x-0 bottom-32 z-10 flex justify-center px-6" onClick={stop}>
          <p className="max-w-sm rounded-2xl border border-line/70 bg-night-2/90 px-5 py-3 text-center text-sm leading-relaxed text-paper/90">
            {wakeOk ? "Phones go quiet when the screen locks, so we'll keep it on and dim for you." : "Leave your screen on and the music will keep going."}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={(e) => {
          stop(e);
          onExit();
        }}
        aria-label="Leave bedside mode"
        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-xl text-faint transition-colors hover:text-paper"
      >
        ×
      </button>

      <div
        className={`absolute inset-x-0 bottom-0 z-10 flex justify-center pb-10 transition-opacity duration-500 ${controls ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={stop}
        aria-hidden={!controls}
      >
        <div className="flex items-center gap-3 rounded-full border border-line/70 bg-night-2/90 px-4 py-3 backdrop-blur-md">
          <IconBtn label="Previous" onClick={onPrev}>
            <path d="M6 4v16M20 5 9 12l11 7z" />
          </IconBtn>
          <button
            type="button"
            onClick={onToggle}
            aria-label={playing ? "Pause" : "Play"}
            className="relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-amber text-night shadow-[0_0_30px_-6px_#d49a6a]"
          >
            <CatEars />
            {playing ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden><path d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5c.6-.4.6-1.2 0-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5Z" /></svg>
            )}
          </button>
          <IconBtn label="Next" onClick={onNext}>
            <path d="M18 4v16M4 5l11 7-11 7z" />
          </IconBtn>
          <span className="mx-1 h-6 w-px bg-line" aria-hidden />
          {sleepMenu}
        </div>
      </div>
    </div>
  );
}

/** Heart to save a song; lives on every track card, tracklist row and the player. */
export function FavButton({ song, className = "" }: { song: Song; className?: string }) {
  const { isFav, toggleFav } = usePlayer();
  const on = isFav(song.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleFav(song.id);
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${song.title} from Saved` : `Save ${song.title}`}
      title={on ? "Saved — tap to remove" : "Save this song"}
      className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/5 ${on ? "text-amber" : "text-muted hover:text-paper"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
        <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />
      </svg>
    </button>
  );
}

const SLEEP_MINUTES = [15, 30, 45, 60];

function SleepMenu({
  sleep,
  label,
  onPick,
  onOff,
  align = "right",
}: {
  sleep: Sleep;
  label: string;
  onPick: (s: Sleep) => void;
  onOff: () => void;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const pick = (s: Sleep) => {
    onPick(s);
    setOpen(false);
  };
  const item = "block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-white/[0.05]";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={sleep ? `Sleep timer on: ${label}` : "Sleep timer"}
        title={sleep ? `Sleep timer: ${label}` : "Sleep timer"}
        className={`flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 text-xs transition-colors hover:bg-white/5 ${sleep ? "text-amber" : "text-muted hover:text-paper"}`}
      >
        <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" fill={sleep ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        </svg>
        {sleep && <span className="tabular-nums">{label}</span>}
      </button>
      {open && (
        <div role="menu" className={`absolute bottom-full z-10 mb-3 w-48 animate-fade-in rounded-2xl border border-line bg-night-2/95 p-2 shadow-[0_24px_60px_-20px_#000] backdrop-blur-md ${align === "left" ? "left-0" : "right-0"}`}>
          <p className="eyebrow px-3 pt-1 pb-2">Sleep timer</p>
          {SLEEP_MINUTES.map((m) => (
            <button key={m} type="button" role="menuitem" className={`${item} ${sleep?.kind === "time" && sleep.mins === m ? "text-amber" : "text-paper"}`} onClick={() => pick({ kind: "time", endAt: Date.now() + m * 60000, mins: m })}>
              {m} minutes
            </button>
          ))}
          <button type="button" role="menuitem" className={`${item} ${sleep?.kind === "song" ? "text-amber" : "text-paper"}`} onClick={() => pick({ kind: "song" })}>
            End of this song
          </button>
          {sleep && (
            <button
              type="button"
              role="menuitem"
              className={`${item} text-muted`}
              onClick={() => {
                onOff();
                setOpen(false);
              }}
            >
              Turn off
            </button>
          )}
          <p className="px-3 pt-2 pb-1 text-[0.7rem] leading-snug text-faint">Fades out over the last 10 seconds, then pauses.</p>
        </div>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-white/5 hover:text-paper"
    >
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function CatEars() {
  return (
    <span aria-hidden className="pointer-events-none absolute -top-[7px] left-1/2 flex w-9 -translate-x-1/2 justify-between">
      <span className="h-0 w-0 border-x-[6px] border-b-[9px] border-x-transparent border-b-amber" />
      <span className="h-0 w-0 border-x-[6px] border-b-[9px] border-x-transparent border-b-amber" />
    </span>
  );
}
