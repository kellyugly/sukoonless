"use client";

/**
 * The whole site sits behind a pane of glass, and a cat lives on the other
 * side. Every so often a paw rises from the bottom of the screen and taps the
 * glass: a soft thump, a ripple, a glint across the pane, and a foggy paw
 * print that slowly fades. Tap the paw and it taps back (and purrs).
 * Off for reduced-motion visitors; can be hidden from the footer.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { RealPaw, PawFog, type RealCoat } from "./RealCat";
import { usePrefs } from "./Prefs";
import { usePlayer } from "./Player";

type Phase = "hidden" | "rising" | "pressed" | "holding" | "sinking";

interface Print {
  id: number;
  x: number;
  /** distance from the bottom of the screen to where the pads touched */
  y: number;
  r: number;
}

export function GlassPaw() {
  const { catOn } = usePrefs();
  const { current } = usePlayer();
  const [ready, setReady] = useState(false);
  const [coat, setCoat] = useState<RealCoat>("black");
  const [phase, setPhase] = useState<Phase>("hidden");
  const [x, setX] = useState(70);
  const [tilt, setTilt] = useState(0);
  const [ripples, setRipples] = useState<Print[]>([]);
  const [prints, setPrints] = useState<Print[]>([]);
  const [glint, setGlint] = useState(0);
  const [purr, setPurr] = useState(false);
  const timers = useRef<number[]>([]);
  const pawRef = useRef<HTMLButtonElement>(null);
  const n = useRef(0);
  const geo = useRef({ x: 0, tilt: 0, bottom: 0 });

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const clearAll = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  /** Ripple + glint + page thump + a fog print where the pads touched. */
  const thump = useCallback(() => {
    const el = pawRef.current;
    if (!el) return;
    // Where the pads touch, from the paw's resting geometry (not its moving box):
    // the pads sit ~31% down the paw, and the paw rests 8% below its full height.
    const w = el.offsetWidth;
    const h = w * 1.5;
    const padsFromBottom = geo.current.bottom + h * (1 - 0.31 - 0.08);
    const cx = geo.current.x;
    const cy = padsFromBottom; // measured from the bottom edge, same as the paw
    const tiltNow = geo.current.tilt;
    const id = ++n.current;
    setRipples((v) => [...v, { id, x: cx, y: cy, r: tiltNow }]);
    setPrints((v) => [...v.slice(-3), { id, x: cx, y: cy, r: tiltNow }]);
    setGlint((g) => g + 1);
    const main = document.getElementById("main");
    main?.classList.remove("glass-thump");
    void main?.offsetWidth;
    main?.classList.add("glass-thump");
    window.setTimeout(() => setRipples((v) => v.filter((p) => p.id !== id)), 1400);
    window.setTimeout(() => setPrints((v) => v.filter((p) => p.id !== id)), 7000);
  }, []);

  const visit = useCallback(() => {
    clearAll();
    const vw = window.innerWidth;
    const nx = Math.round(vw * (0.12 + Math.random() * 0.76));
    const nt = Math.round(Math.random() * 16 - 8);
    setX(nx);
    setTilt(nt);
    geo.current.x = nx;
    geo.current.tilt = nt;
    setPhase("rising");
    later(900, () => {
      setPhase("pressed");
      thump();
    });
    later(1150, () => setPhase("holding"));
    // sometimes a second little tap
    if (Math.random() < 0.55) {
      later(1900, () => {
        setPhase("pressed");
        thump();
      });
      later(2150, () => setPhase("holding"));
    }
    later(3600, () => setPhase("sinking"));
    later(4600, () => setPhase("hidden"));
    later(4600 + 45000 + Math.random() * 45000, () => visit());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thump]);

  useEffect(() => {
    let c: RealCoat = "black";
    try {
      const saved = window.sessionStorage.getItem("sukoonless:coat2") as RealCoat | null;
      c = saved && ["black", "white", "ginger"].includes(saved) ? saved : (["black", "black", "white", "ginger"] as RealCoat[])[Math.floor(Math.random() * 4)];
      window.sessionStorage.setItem("sukoonless:coat2", c);
    } catch {
      /* ignore */
    }
    setCoat(c);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !catOn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // ?paw=now (handy for showing it off) brings the cat to the glass right away
    const now = new URLSearchParams(window.location.search).get("paw") === "now";
    later(now ? 400 : 9000, visit);
    return clearAll;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, catOn]);

  const tapBack = () => {
    if (phase === "hidden" || phase === "sinking") return;
    setPhase("pressed");
    thump();
    setPurr(true);
    window.setTimeout(() => setPurr(false), 2600);
    later(240, () => setPhase("holding"));
  };

  if (!ready || !catOn) return null;

  const bottom = current ? 118 : 0;
  geo.current.bottom = bottom;
  const shown = phase === "rising" || phase === "pressed" || phase === "holding";

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden print:hidden" aria-hidden={!shown}>
      {/* the pane itself: faint edge light that only shows when something touches it */}
      <div key={`pane-${glint}`} className={`absolute inset-0 ${glint ? "glass-pane-flash" : "opacity-0"}`} />
      {glint > 0 && <div key={`glint-${glint}`} className="glass-glint absolute inset-0" />}

      {ripples.map((p) => (
        <span key={p.id} className="glass-ripple absolute" style={{ left: p.x, bottom: p.y, margin: "0 0 -10px -10px" }} />
      ))}
      <PrintsLayer prints={prints} />

      <button
        ref={pawRef}
        type="button"
        onClick={tapBack}
        tabIndex={shown ? 0 : -1}
        aria-label="A cat's paw tapping the glass. Tap it back."
        className="pointer-events-auto absolute w-[96px] cursor-pointer sm:w-[128px]"
        style={{
          left: x,
          bottom,
          transform: `translateX(-50%) translateY(${shown ? "8%" : "105%"}) rotate(${tilt}deg)`,
          transition:
            phase === "rising"
              ? "transform .9s cubic-bezier(.2,.8,.2,1)"
              : phase === "sinking"
                ? "transform 1s cubic-bezier(.6,0,.8,.4)"
                : "transform .25s ease",
        }}
      >
        <RealPaw coat={coat} pressed={phase === "pressed"} className="block w-full drop-shadow-[0_-6px_18px_rgba(0,0,0,.55)]" />
        {purr && <span className="absolute -top-6 left-1/2 -translate-x-1/2 animate-zzz font-serif text-sm whitespace-nowrap text-amber/90 italic">prrr…</span>}
      </button>
    </div>
  );
}

/** Fog prints positioned where the pads touched. */
function PrintsLayer({ prints }: { prints: Print[] }) {
  return (
    <>
      {prints.map((p) => (
        <div key={`fog-${p.id}`} className="paw-fog absolute" style={{ left: p.x, bottom: p.y, transform: `translate(-50%,50%) rotate(${p.r}deg)` }}>
          <PawFog className="w-[118px] sm:w-[140px]" />
        </div>
      ))}
    </>
  );
}
