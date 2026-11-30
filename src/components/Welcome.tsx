"use client";

/**
 * The story in the name.
 * "Sukoon" means peace — the calm after a storm. "Sukoonless" is how people
 * arrive. The logo strikes the word through like a diary correction, and a
 * soft word above keeps trying synonyms. At the very bottom of every page the
 * line lifts, and "Sukoon" stands on its own for a moment.
 */
import { useEffect, useRef, useState } from "react";

const WORDS = ["rest", "aaram", "calm", "quiet", "peace", "sukoon"];

/** Hand-drawn strike line, drawn on when `drawn` is true. */
function Strike({ drawn, lifted = false, thick = 3 }: { drawn: boolean; lifted?: boolean; thick?: number }) {
  return (
    <svg
      viewBox="0 0 300 24"
      preserveAspectRatio="none"
      aria-hidden
      className={`pointer-events-none absolute inset-x-[-4%] top-[52%] h-[0.32em] w-[108%] -translate-y-1/2 transition-all duration-[1400ms] ease-out ${
        lifted ? "-translate-y-[1.4em] opacity-0" : "opacity-100"
      }`}
    >
      <path
        d="M4 15 C 60 9, 120 17, 170 11 S 260 8, 296 12"
        fill="none"
        stroke="#d49a6a"
        strokeWidth={thick}
        strokeLinecap="round"
        pathLength={1}
        style={{ strokeDasharray: 1, strokeDashoffset: drawn ? 0 : 1, transition: "stroke-dashoffset 1.2s cubic-bezier(.6,.1,.3,1) .3s" }}
      />
    </svg>
  );
}

/** The wordmark. size="sm" for the header, "xl" for the hero. */
export function SukoonMark({ size = "sm", animate = false }: { size?: "sm" | "xl"; animate?: boolean }) {
  const [drawn, setDrawn] = useState(!animate);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!animate) return;
    const t1 = window.setTimeout(() => setDrawn(true), 250);
    const t2 = window.setInterval(() => setI((x) => (x + 1) % WORDS.length), 2600);
    return () => {
      window.clearTimeout(t1);
      window.clearInterval(t2);
    };
  }, [animate]);

  if (size === "sm") {
    return (
      <span className="font-serif text-xl tracking-tight text-paper">
        <span className="relative inline-block">
          Sukoon
          <Strike drawn thick={4} />
        </span>
        <span className="text-amber/90 italic">less</span>
      </span>
    );
  }

  return (
    <span className="font-serif text-display tracking-tight text-paper">
      <span className="relative inline-block">
        {animate && (
          <span
            key={WORDS[i]}
            aria-hidden
            className="absolute -top-[0.55em] left-[8%] animate-fade-in font-serif text-[0.32em] text-amber/80 italic"
            style={{ transform: "rotate(-4deg)" }}
          >
            {WORDS[i]}
          </span>
        )}
        Sukoon
        <Strike drawn={drawn} />
      </span>
      <span className="text-amber/90 italic">less</span>
    </span>
  );
}

export const WELCOME_LINE = "For the ones who are sukoon-less tonight. Stay a while — we'll keep the light on.";

/** Short "why the name" note. */
export function WhySukoonless({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "" : "card mx-auto max-w-3xl p-7 sm:p-10"}>
      <p className="eyebrow">Why Sukoonless?</p>
      <p className={`mt-3 font-serif leading-relaxed text-paper ${compact ? "text-base" : "text-xl sm:text-2xl"}`}>
        <em>Sukoon</em> is the Hindi-Urdu word for peace — the stillness after a storm, the long exhale at the end of a
        hard day.
      </p>
      <p className={`mt-3 leading-relaxed text-muted ${compact ? "text-sm" : ""}`}>
        Sukoonless is how most of us arrive here: restless, sleepless, a little lost. Maybe someone left. Maybe someone
        died, or home is far away, or work has emptied you out, or the room is full and you still feel alone. This is a
        place to sit with that — songs, lines, films, books and other people&apos;s stories — until a little of the
        sukoon comes back. No login, no noise, no rush.
      </p>
    </div>
  );
}

/** A short, human note from the person who made this. */
export function CreatorNote() {
  return (
    <div id="why-i-built-this" className="mx-auto max-w-3xl scroll-mt-28 border-l-2 border-amber/40 pl-6 sm:pl-8">
      <p className="eyebrow">Why I built this</p>
      <div className="mt-4 space-y-4 font-serif text-lg leading-relaxed text-paper/90">
        <p>
          Honestly, I made Sukoonless for myself. On the heavy nights I kept typing the same song names into search bars,
          scrolling past ads and noise just to reach the three songs, the one film line, or the story that actually helped. I
          wanted one ready-made corner where all of it was already waiting.
        </p>
        <p>
          Then it felt a bit selfish to keep it to myself. So I opened it up — for anyone on the same wavelength. Music,
          lines, films and reads, all under one roof. No login, no feed to keep up with. Just somewhere to sit for a while.
        </p>
      </div>
      <p className="mt-6 font-serif text-lg text-amber/90 italic">It was never about who made it. It's about who it's made for — maybe you, tonight.</p>
    </div>
  );
}

/**
 * The quiet ending at the bottom of every page: as it scrolls into view the
 * strike line lifts away and "Sukoon" stands alone.
 */
export function SukoonReturns() {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((e) => {
      if (e[0]?.isIntersecting) {
        window.setTimeout(() => setSeen(true), 500);
        io.disconnect();
      }
    }, { threshold: 0.8 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="mx-auto max-w-page px-5 pt-16 pb-6 text-center">
      <p className="font-serif text-5xl tracking-tight text-paper sm:text-6xl">
        <span className="relative inline-block">
          Sukoon
          <Strike drawn lifted={seen} />
        </span>
        <span className={`inline-block overflow-hidden align-bottom text-amber/90 italic transition-all delay-700 duration-[1400ms] ${seen ? "max-w-0 opacity-0" : "max-w-[3em] opacity-100"}`}>less</span>
      </p>
      <p className={`mt-4 text-sm text-muted transition-opacity duration-1000 ${seen ? "opacity-100" : "opacity-0"}`}>
        You came in without it. Take a little of it with you.
      </p>
    </div>
  );
}
