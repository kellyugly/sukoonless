"use client";

import Link from "next/link";
import { useState } from "react";
import { lengthLabel, type Article, type Dialogue, type Meme, type Movie, type MoodId, type Song } from "@/lib/types";
import { moodLabel } from "@/lib/moods";
import { usePrefs } from "./Prefs";
import { formatDate } from "@/lib/format";
import { hash, spotifySearch, spotifyTrack, ytWatch } from "@/lib/media";
import { Thumb, YouTubeEmbed } from "./Embeds";
import { FavButton, usePlayer } from "./Player";
import { AddButton } from "./Playlists";
import { StoryButton } from "./StoryShare";
import { SendButton } from "./SendToSomeone";
import { MoodArt, Paw, Vinyl } from "./Cat";

export function MoodTags({ moods, className = "" }: { moods: MoodId[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Moods">
      {moods.map((m) => (
        <li key={m} className="rounded-full border border-line px-2.5 py-0.5 text-[0.7rem] tracking-wide text-muted">
          {moodLabel(m)}
        </li>
      ))}
    </ul>
  );
}

export function Equalizer({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span key={i} className="w-[3px] origin-bottom animate-eq rounded-full bg-amber" style={{ height: "100%", animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}

/* ---------------------------------------------------------------- Songs */

export function SongCard({ song, queue }: { song: Song; queue?: Song[] }) {
  const { play, current, status } = usePlayer();
  const { t } = usePrefs();
  const isCurrent = current?.id === song.id;
  const q = `${song.title} ${song.artist}`;

  return (
    <article className={`card card-peek flex flex-col ${isCurrent ? "!border-amber/50" : ""}`} id={`song-${song.id}`}>
      <button
        type="button"
        onClick={() => play(song, queue)}
        aria-label={`Play ${song.title} by ${song.artist}`}
        className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-t-2xl bg-night-3"
      >
        {song.youtubeId && <Thumb id={song.youtubeId} />}
        <span className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/20" />
        <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-night/80 py-1.5 pr-3.5 pl-1.5 text-xs text-paper backdrop-blur transition-transform duration-300 group-hover:scale-105">
          <Vinyl className="h-7 w-7" spinning={isCurrent && status === "playing"} />
          {isCurrent && status === "playing" ? (
            <>
              <Equalizer /> {t("card.playing")}
            </>
          ) : (
            t("card.play")
          )}
        </span>
      </button>
      <FavButton song={song} className="absolute top-3 left-3 z-10 bg-night/70 backdrop-blur" />
      <AddButton song={song} className="absolute top-3 left-14 z-10 bg-night/70 backdrop-blur" />

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-xl leading-snug text-paper">{song.title}</h3>
        <p className="mt-1 text-sm text-muted">{song.artist}</p>
        <p className="mt-0.5 text-xs text-faint">
          {song.album} · {song.year}
        </p>

        <div className="tv-why mt-4 border-l-2 border-amber/50 pl-4">
          <p className="eyebrow !text-amber/90">{t("card.why")}</p>
          <p className="mt-1.5 text-[0.92rem] leading-relaxed text-paper/90">{song.whyItHits}</p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <LangBadge song={song} />
            <MoodTags moods={song.moods.slice(0, 2)} />
          </div>
          {/* web links are no use with a TV remote */}
          <div data-tv-hide className="flex gap-3 text-xs">
            {song.youtubeId && (
              <a href={ytWatch(song.youtubeId)} target="_blank" rel="noreferrer" className="text-muted underline decoration-line underline-offset-4 hover:text-paper">
                YouTube ↗
              </a>
            )}
            <a href={song.spotifyId ? spotifyTrack(song.spotifyId) : spotifySearch(q)} target="_blank" rel="noreferrer" className="text-muted underline decoration-line underline-offset-4 hover:text-paper hover:decoration-dusk">
              Spotify ↗
            </a>
          </div>
        </div>
        <div data-tv-hide className="mt-3 flex flex-wrap gap-2">
          <SendButton id={song.id} title={song.title} />
          <StoryButton song={song} />
        </div>
      </div>
    </article>
  );
}

/** Compact row for tracklists. */
/** wrapOnPhone: under 640px, a 64px thumbnail and titles that wrap to two lines instead of being cut. */
export function SongRow({ song, queue, n, wrapOnPhone = false, meta }: { song: Song; queue: Song[]; n: number; wrapOnPhone?: boolean; meta?: string }) {
  const { play, current, status } = usePlayer();
  const isCurrent = current?.id === song.id;
  return (
    <li className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => play(song, queue)}
        className={`group flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.03] ${isCurrent ? "bg-amber-soft" : ""}`}
      >
        <span className="w-6 text-right text-xs text-faint tabular-nums">{isCurrent && status === "playing" ? <Equalizer /> : n}</span>
        <span className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-md bg-night-3 ${wrapOnPhone ? "max-sm:h-9 max-sm:w-16" : ""}`}>{song.youtubeId && <Thumb id={song.youtubeId} />}</span>
        <span className="min-w-0 flex-1">
          <span className={`block font-serif text-base ${wrapOnPhone ? "max-sm:line-clamp-2 sm:truncate" : "truncate"} ${isCurrent ? "text-amber" : "text-paper"}`}>{song.title}</span>
          <span className="block truncate text-xs text-muted">
            {song.artist} · {song.secs ? lengthLabel(song.secs) : song.album}
          </span>
        </span>
        <span className="hidden text-xs text-faint sm:block">{meta ?? (song.secs ? "" : song.year)}</span>
      </button>
      <FavButton song={song} />
      <AddButton song={song} />
    </li>
  );
}

/* ------------------------------------------------------------ Dialogues */

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export function formatQuote(d: Dialogue) {
  return `“${d.quote}”${d.translation ? ` (${d.translation})` : ""} — ${d.character}, ${d.title} (${d.year})`;
}

export function DialogueCard({ d, large = false }: { d: Dialogue; large?: boolean }) {
  const { t } = usePrefs();
  const [scene, setScene] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const video = d.sceneYoutubeId ?? d.thumbYoutubeId;

  const flash = (s: string) => {
    setStatus(s);
    window.setTimeout(() => setStatus(null), 1800);
  };
  const onCopy = async () => flash((await copyText(formatQuote(d))) ? t("card.copied") : "Couldn't copy");
  const onShare = async () => {
    const url = `${window.location.origin}/dialogues/#${d.id}`;
    const text = formatQuote(d);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${d.title} — Sukoonless`, text, url });
      } catch {
        /* cancelled */
      }
      return;
    }
    flash((await copyText(`${text}\n${url}`)) ? "Link copied ✓" : "Couldn't copy");
  };

  return (
    <figure id={d.id} className={`card card-peek flex scroll-mt-28 flex-col ${large ? "md:grid md:grid-cols-[1.1fr_1fr]" : ""}`}>
      {/* picture */}
      <div className={`group relative overflow-hidden rounded-t-2xl bg-night-3 ${large ? "md:rounded-tr-none md:rounded-l-2xl" : ""} ${large ? "aspect-video md:aspect-auto md:min-h-80" : "aspect-[16/8]"}`}>
        {scene && video ? (
          <YouTubeEmbed id={video} title={`${d.title} — ${d.sceneYoutubeId ? "scene" : "trailer"}`} autoLoad bare />
        ) : (
          <>
            {d.thumbYoutubeId ? (
              <Thumb id={d.thumbYoutubeId} alt={`Still from ${d.title}`} className="opacity-70 grayscale-[35%]" />
            ) : (
              <MoodArt seed={hash(d.id)} className="absolute inset-0 h-full w-full" />
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-night/10" />
            <span className="absolute top-3 left-3 rounded-full bg-night/70 px-2.5 py-1 text-[0.65rem] tracking-wide text-paper/80 backdrop-blur">
              {d.title} · {d.year}
            </span>
          </>
        )}
      </div>

      <div className={`flex flex-1 flex-col ${large ? "p-7 sm:p-10" : "p-6"}`}>
        <span className="font-serif text-5xl leading-none text-amber/60" aria-hidden>
          “
        </span>
        <blockquote className={`-mt-3 font-serif text-paper ${large ? "text-quote" : "text-xl leading-snug sm:text-[1.35rem]"}`}>{d.quote}</blockquote>
        {d.translation && <p className={`mt-3 font-serif text-muted italic ${large ? "text-lg" : "text-[0.95rem]"}`}>{d.translation}</p>}
        <figcaption className="mt-5 text-sm">
          <span className="text-paper">{d.character}</span>
          <span className="text-muted">
            {" "}
            · {d.title} · {d.year}
          </span>
          <span className="mt-1 block text-xs text-faint">
            {d.language} · {d.source}
          </span>
        </figcaption>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
          {video && (
            <ActionButton onClick={() => setScene((s) => !s)} pressed={scene}>
              {scene ? t("card.hide") : d.sceneYoutubeId ? t("card.scene") : t("card.trailer")}
            </ActionButton>
          )}
          {scene && video && (
            <a href={ytWatch(video)} target="_blank" rel="noreferrer" className="text-xs text-faint underline decoration-line underline-offset-4 hover:text-paper">
              YouTube ↗
            </a>
          )}
          <ActionButton onClick={onCopy}>{t("card.copy")}</ActionButton>
          <ActionButton onClick={onShare}>{t("card.share")}</ActionButton>
          <SendButton id={d.id} title={`${d.title} · ${d.character}`} />
          <StoryButton dialogue={d} />
          <span className="ml-1 text-xs text-amber" role="status" aria-live="polite">
            {status}
          </span>
        </div>
        {!large && <MoodTags moods={d.moods} className="mt-4" />}
      </div>
    </figure>
  );
}

function ActionButton({ onClick, children, pressed }: { onClick: () => void; children: React.ReactNode; pressed?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className="pill-cat cursor-pointer rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-amber/50 hover:text-paper aria-pressed:border-dusk aria-pressed:text-paper"
    >
      {children}
    </button>
  );
}

/* --------------------------------------------------------------- Movies */

export function MovieCard({ m }: { m: Movie }) {
  const { t } = usePrefs();
  const [trailer, setTrailer] = useState(false);
  const jw = `https://www.justwatch.com/in/search?q=${encodeURIComponent(m.title)}`;
  return (
    <article className="card card-peek flex flex-col" id={m.id}>
      <div className="group relative aspect-video overflow-hidden rounded-t-2xl bg-night-3">
        {trailer && m.trailerYoutubeId ? (
          <YouTubeEmbed id={m.trailerYoutubeId} title={`${m.title} trailer`} autoLoad bare />
        ) : (
          <button
            type="button"
            disabled={!m.trailerYoutubeId}
            onClick={() => setTrailer(true)}
            aria-label={m.trailerYoutubeId ? `Play the ${m.title} trailer` : undefined}
            className="absolute inset-0 cursor-pointer disabled:cursor-default"
          >
            {m.trailerYoutubeId ? <Thumb id={m.trailerYoutubeId} alt={`${m.title} trailer still`} /> : <MoodArt seed={hash(m.id)} className="absolute inset-0 h-full w-full" />}
            <span className="absolute inset-0 bg-gradient-to-t from-night via-night/10 to-transparent" />
            <span className="absolute top-3 left-3 flex gap-1.5">
              <span className="rounded-full bg-dusk/80 px-2.5 py-0.5 text-[0.65rem] text-paper">{m.format}</span>
              <span className="rounded-full bg-night/70 px-2.5 py-0.5 text-[0.65rem] text-paper/80 backdrop-blur">{m.origin}</span>
            </span>
            {m.trailerYoutubeId && (
              <span className="absolute right-3 bottom-3 flex items-center gap-2 rounded-full bg-night/80 py-1 pr-3 pl-1 text-xs text-paper backdrop-blur">
                <Vinyl className="h-6 w-6 transition-transform duration-700 group-hover:rotate-180" /> Trailer
              </span>
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h2 className="font-serif text-2xl leading-tight text-paper">{m.title}</h2>
        <p className="mt-1 text-sm text-muted">
          {m.language} · {m.year}
        </p>
        <p className="mt-4 leading-relaxed text-paper/85">{m.summary}</p>

        <div className="mt-auto pt-5">
          <MoodTags moods={m.moods} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
            <p className="text-muted">
              <span className="eyebrow mr-2">{t("card.stream")}</span>
              <span className="text-paper">{m.whereToWatch.join(" · ")}</span>
            </p>
            <a href={jw} target="_blank" rel="noreferrer" className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-paper hover:decoration-dusk">
              {t("card.where")}
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------- Articles */

const CAT: Record<Article["category"], string> = {
  "even-they-break": "Even They Break",
  "voices-interviews": "Voices & Interviews",
};

export function ArticleCover({ a, className = "" }: { a: Article; className?: string }) {
  return (
    <div className={`group relative overflow-hidden bg-night-3 ${className}`}>
      {a.videoYoutubeId ? <Thumb id={a.videoYoutubeId} alt="" className="opacity-80" /> : <MoodArt seed={hash(a.slug)} className="absolute inset-0 h-full w-full" />}
      <span className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent" />
    </div>
  );
}

export function ArticleRow({ a }: { a: Article }) {
  return (
    <article className="group border-b border-line py-8 first:pt-2">
      <Link href={`/reads/${a.slug}/`} className="grid gap-6 sm:grid-cols-[1fr_13rem] sm:items-start">
        <div>
          <p className="eyebrow">
            <span className={a.category === "even-they-break" ? "text-amber/90" : "text-dusk"}>{CAT[a.category]}</span>
            <span className="mx-2 text-faint">/</span>
            {a.subject}
          </p>
          <h2 className="mt-3 font-serif text-2xl leading-snug text-paper transition-colors group-hover:text-amber sm:text-[1.7rem]">{a.title}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">{a.dek}</p>
          <p className="mt-4 text-xs text-faint">
            {formatDate(a.date)} · {a.readMinutes} min read
          </p>
        </div>
        <ArticleCover a={a} className="order-first aspect-video rounded-xl sm:order-none" />
      </Link>
    </article>
  );
}

export function ArticleTile({ a }: { a: Article }) {
  return (
    <Link href={`/reads/${a.slug}/`} className="card card-peek group flex flex-col transition-colors hover:border-amber/30">
      <ArticleCover a={a} className="aspect-video rounded-t-2xl" />
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow">
          <span className={a.category === "even-they-break" ? "text-amber/90" : "text-dusk"}>{CAT[a.category]}</span>
        </p>
        <h3 className="mt-3 font-serif text-xl leading-snug text-paper group-hover:text-amber">{a.title}</h3>
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">{a.dek}</p>
        <p className="mt-auto pt-5 text-xs text-faint">
          {a.subject} · {a.readMinutes} min read
        </p>
      </div>
    </Link>
  );
}

/* ---------------------------------------------------------------- Memes */

export function MemeCard({ m }: { m: Meme }) {
  return (
    <figure className="card card-peek relative p-6">
      <Paw className="absolute right-2 bottom-2 h-14 w-14 rotate-[-18deg] text-white/[0.03]" />
      <p className="text-paper/90">{m.setup}</p>
      <p className="mt-3 font-serif text-lg leading-snug text-amber">{m.punchline}</p>
      <MoodTags moods={m.moods} className="mt-5" />
    </figure>
  );
}

/** Small "Hindi" / "English" label so everyone can tell at a glance. */
export function LangBadge({ song }: { song: Song }) {
  if (!song.lang || song.lang === "instrumental") return null;
  const hi = song.lang === "hindi";
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-[0.7rem] ${hi ? "bg-amber-soft text-amber" : "bg-dusk-soft text-dusk"}`}>
      {hi ? "Hindi" : "English"}
    </span>
  );
}
