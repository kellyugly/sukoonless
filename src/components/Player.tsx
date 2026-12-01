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
import { Vinyl } from "./Cat";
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
  const [blocked, setBlocked] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);
  const [minimised, setMinimised] = useState(false);
  const { t } = usePrefs();

  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const readyRef = useRef(false);
  const pendingRef = useRef<string | null>(null);
  const stateRef = useRef({ queue, index, blocked });
  stateRef.current = { queue, index, blocked };
  const skipTimer = useRef<number | null>(null);

  const current = queue[index] ?? null;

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

  /* ---- sleep timer ---- */
  const [sleep, setSleep] = useState<Sleep>(null);
  const sleepRef = useRef<Sleep>(null);
  sleepRef.current = sleep;
  const [, setTick] = useState(0);
  const endSleep = useCallback((pause: boolean) => {
    const p = playerRef.current;
    if (pause) p?.pauseVideo();
    window.setTimeout(() => p?.setVolume(100), pause ? 600 : 0);
    setSleep(null);
  }, []);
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
                window.setTimeout(() => playerRef.current?.setVolume(100), 600);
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
      // Remember the song and the spot, for "pick up where you left off".
      const { queue: q, index: i } = stateRef.current;
      const song = q[i];
      if (song) saveLocal(KEYS.resume, { song, t: Math.floor(at) });
    }, 1000);
    return () => window.clearInterval(t);
  }, [status]);

  const play = useCallback((song: Song, list?: Song[]) => {
    const q = list && list.length ? list : [song];
    const i = Math.max(0, q.findIndex((s) => s.id === song.id));
    setQueue(q);
    setIndex(i);
    setMinimised(false);
    if (stateRef.current.queue[stateRef.current.index]?.id === song.id && playerRef.current && readyRef.current) {
      playerRef.current.seekTo(0, true);
      playerRef.current.playVideo();
    }
  }, []);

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

  const value: PlayerCtx = {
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
  const dismissResume = () => {
    setResume(null);
    saveLocal(KEYS.resume, null);
  };
  const shown = current ?? waiting?.song ?? null;
  const visible = !!shown;
  const sleepLabel =
    sleep?.kind === "time" ? `${Math.max(1, Math.ceil((sleep.endAt - Date.now()) / 60000))}m` : sleep?.kind === "song" ? "end of song" : "";

  return (
    <Ctx.Provider value={value}>
      {children}
      {visible && <div className="h-28 sm:h-32" aria-hidden />}

      <div
        role="region"
        aria-label="Music player"
        className={`fixed inset-x-0 bottom-0 z-50 transition-transform duration-500 ${visible ? "translate-y-0" : "translate-y-[110%]"}`}
      >
        <div className="relative border-t border-line bg-night-2/95 shadow-[0_-20px_60px_-20px_#000] backdrop-blur-lg">
          {/* progress */}
          <div className="absolute inset-x-0 top-0 h-[2px] bg-line/60">
            <div className="h-full bg-gradient-to-r from-dusk to-amber transition-[width] duration-1000" style={{ width: `${progress}%` }} />
          </div>

          <div className="mx-auto flex max-w-page items-center gap-3 px-3 py-3 sm:gap-5 sm:px-5">
            {/* the YouTube video itself (kept visible, as YouTube requires) */}
            <div
              className={`relative shrink-0 overflow-hidden rounded-lg bg-black ring-1 ring-line transition-all duration-300 ${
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

            <div className="min-w-0 flex-1">
              {waiting ? (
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
              <p className="mt-1 truncate font-serif text-lg text-paper sm:text-xl">{shown?.title}</p>
              <p className="truncate text-xs text-muted sm:text-sm">
                {shown?.artist} · {shown?.album}
              </p>
              {/* phones: heart and sleep timer sit under the title so the controls keep their room */}
              <div className="-ml-2 flex items-center sm:hidden">
                {shown && <FavButton song={shown} />}
                {!waiting && <SleepMenu sleep={sleep} label={sleepLabel} onPick={setSleep} onOff={() => endSleep(false)} align="left" />}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <span className="hidden sm:contents">
                {shown && <FavButton song={shown} />}
                {!waiting && <SleepMenu sleep={sleep} label={sleepLabel} onPick={setSleep} onOff={() => endSleep(false)} />}
              </span>
              <span className={waiting ? "hidden sm:contents" : "contents"}>
                <IconBtn label="Previous" onClick={() => advance(-1)}>
                  <path d="M6 4v16M20 5 9 12l11 7z" />
                </IconBtn>
              </span>
              <button
                type="button"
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
            </div>

            <div className="hidden shrink-0 items-center gap-3 md:flex">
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
            <button type="button" onClick={waiting ? dismissResume : close} className="cursor-pointer px-1 text-xs text-faint hover:text-paper md:hidden" aria-label="Close player">
              ✕
            </button>
          </div>
        </div>
      </div>
    </Ctx.Provider>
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
