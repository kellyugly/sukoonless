"use client";

import { useState } from "react";
import { ytThumb, ytWatch } from "@/lib/media";
import { Vinyl } from "./Cat";

/**
 * Inline video (scenes, trailers, interviews). Shows the real YouTube
 * thumbnail; the player only loads when someone taps it.
 */
export function YouTubeEmbed({
  id,
  title,
  autoLoad = false,
  label = "Play",
  bare = false,
}: {
  id: string;
  title: string;
  autoLoad?: boolean;
  label?: string;
  /** Fill the parent box (which must be positioned) with just the player. */
  bare?: boolean;
}) {
  const [on, setOn] = useState(autoLoad);

  if (on && bare) {
    return (
      <iframe
        className="absolute inset-0 h-full w-full bg-black"
        src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
        title={title}
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
      />
    );
  }

  if (on) {
    return (
      <div>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={title}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <a href={ytWatch(id)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-faint underline decoration-line underline-offset-4 hover:text-paper">
          Won&apos;t play here? Open on YouTube ↗
        </a>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      aria-label={`${label}: ${title}`}
      className="group relative block aspect-video w-full cursor-pointer overflow-hidden rounded-xl border border-line bg-night-2"
    >
      <Thumb id={id} />
      <span className="absolute inset-0 bg-gradient-to-t from-night/80 via-night/10 to-transparent" />
      <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-night/80 py-1.5 pr-3.5 pl-1.5 text-xs text-paper backdrop-blur transition-transform duration-300 group-hover:scale-105">
        <Vinyl className="h-7 w-7 transition-transform duration-700 group-hover:rotate-180" />
        {label}
      </span>
    </button>
  );
}

/** Lazy YouTube thumbnail that covers its box. */
export function Thumb({ id, className = "", alt = "" }: { id: string; className?: string; alt?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ytThumb(id)}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={`tame-thumb absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-700 group-hover:scale-[1.04] ${className}`}
    />
  );
}

export function PlayIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
      <path d="M4.5 2.8v10.4c0 .6.6.9 1.1.6l8-5.2c.5-.3.5-.9 0-1.2l-8-5.2c-.5-.3-1.1 0-1.1.6Z" />
    </svg>
  );
}
