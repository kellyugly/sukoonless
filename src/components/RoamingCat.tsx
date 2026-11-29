"use client";

/**
 * A cat that lives along the bottom of the page. It strolls about at its own
 * pace, sits and slow-blinks, grooms a paw, curls up and purrs, and sometimes
 * wiggles and pounces on a ball of wool.
 * Tap it and it purrs. It never blocks anything, stays out of the player's way,
 * keeps still for people who prefer reduced motion, and can be sent to sleep
 * from the footer.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { CatFigure, type Coat, type Pose } from "./Cat";
import { usePrefs } from "./Prefs";
import { usePlayer } from "./Player";

const SPEED = 55; // px per second — nonchalant

export function RoamingCat() {
  const { catOn } = usePrefs();
  const { current } = usePlayer();
  const [ready, setReady] = useState(false);
  const [coat, setCoat] = useState<Coat>("black");
  const [pose, setPose] = useState<Pose>("loaf");
  const [x, setX] = useState(0);
  const [dir, setDir] = useState<1 | -1>(-1);
  const [walkSecs, setWalkSecs] = useState(0);
  const [purr, setPurr] = useState(false);
  const [still, setStill] = useState(false);
  const [w, setW] = useState(104);
  const timer = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const xRef = useRef(0);
  xRef.current = x;

  const clear = () => {
    if (timer.current) window.clearTimeout(timer.current);
  };

  const later = (secs: number, fn: () => void) => {
    clear();
    timer.current = window.setTimeout(fn, secs * 1000);
  };

  const maxX = useCallback(() => Math.max(0, window.innerWidth - w - 12), [w]);

  const next = useCallback(() => {
    const r = Math.random();
    if (r < 0.45) {
      // stroll somewhere
      const target = 12 + Math.random() * (maxX() - 12);
      const dist = Math.abs(target - xRef.current);
      if (dist < 80) return later(1, next);
      const secs = dist / SPEED;
      setDir(target > xRef.current ? 1 : -1);
      setWalkSecs(secs);
      setPose("walk");
      requestAnimationFrame(() => setX(target));
      later(secs, () => {
        setWalkSecs(0);
        setPose("sit");
        later(3 + Math.random() * 5, next);
      });
    } else if (r < 0.58) {
      setPose("sit");
      later(5 + Math.random() * 6, next);
    } else if (r < 0.68) {
      setPose("groom");
      later(4 + Math.random() * 4, next);
    } else if (r < 0.86) {
      setPose("loaf");
      later(12 + Math.random() * 14, next);
    } else {
      setPose("play");
      later(6 + Math.random() * 5, next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxX]);

  // First appearance.
  useEffect(() => {
    let c: Coat = "black";
    try {
      const saved = window.sessionStorage.getItem("sukoonless:coat");
      c = saved === "white" || saved === "black" ? saved : Math.random() < 0.6 ? "black" : "white";
      window.sessionStorage.setItem("sukoonless:coat", c);
    } catch {
      /* ignore */
    }
    setCoat(c);
    const small = window.innerWidth < 640;
    setW(small ? 78 : 104);
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setX(Math.max(0, window.innerWidth - (small ? 78 : 104) - 24));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !catOn) return;
    if (still) {
      setPose("loaf");
      return;
    }
    later(4, next);
    const onResize = () => setX((v) => Math.min(v, maxX()));
    window.addEventListener("resize", onResize);
    return () => {
      clear();
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, catOn, still]);

  const pet = () => {
    if (pose === "walk" && boxRef.current) {
      // stop right where it is
      const left = boxRef.current.getBoundingClientRect().left;
      setWalkSecs(0);
      setX(left);
    }
    setPose("loaf");
    setPurr(true);
    window.setTimeout(() => setPurr(false), 4500);
    if (!still) later(10, next);
  };

  if (!ready || !catOn) return null;

  const bottom = current ? 122 : 4;

  return (
    <div
      ref={boxRef}
      className="pointer-events-none fixed left-0 z-30 print:hidden"
      style={{
        bottom,
        width: w,
        transform: `translateX(${x}px)`,
        transition: walkSecs ? `transform ${walkSecs}s linear, bottom .5s ease` : "bottom .5s ease",
      }}
    >
      {purr && (
        <span className="absolute -top-5 left-1/2 -translate-x-1/2 animate-zzz font-serif text-sm whitespace-nowrap text-amber/90 italic">
          prrr… prrr…
        </span>
      )}
      <button
        type="button"
        onClick={pet}
        title="Pet the cat"
        aria-label="A cat. Tap to pet it."
        className="pointer-events-auto block w-full cursor-pointer"
        style={{ transform: `scaleX(${dir})` }}
      >
        <CatFigure coat={coat} pose={pose} className={`block w-full ${purr ? "cat-purr" : ""}`} />
      </button>
    </div>
  );
}
