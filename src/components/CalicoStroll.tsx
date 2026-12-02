"use client";

/**
 * Every so often a little calico wanders along the bottom of the screen: she walks in, stops to
 * play with her ball, nap, drink some water or pounce at nothing, then wanders off again.
 * She never blocks a tap, stays out of the player's way, sleeps for reduced-motion visitors,
 * and goes away with "Let the cat nap" in the footer. Add ?cat=now to see her straight away.
 */
import { useEffect, useRef, useState } from "react";
import { ChibiCat, type ChibiPose } from "./ChibiCat";
import { usePrefs } from "./Prefs";
import { usePlayer } from "./Player";

type Phase = "off" | "in" | "stay" | "out";
const ACTS: ChibiPose[] = ["play", "loaf", "drink", "pounce"];
const STAY: Record<string, number> = { play: 9000, loaf: 16000, drink: 8000, pounce: 6000 };
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function CalicoStroll() {
  const { catOn } = usePrefs();
  const { current } = usePlayer();
  const [phase, setPhase] = useState<Phase>("off");
  const [x, setX] = useState(-20); // vw
  const [ms, setMs] = useState(0); // how long the current walk takes
  const [act, setAct] = useState<ChibiPose>("play");
  const timers = useRef<number[]>([]);
  const lastAct = useRef<ChibiPose | null>(null);

  useEffect(() => {
    if (!catOn) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const later = (fn: () => void, t: number) => timers.current.push(window.setTimeout(fn, t));
    const now = new URLSearchParams(window.location.search).get("cat") === "now";

    const visit = () => {
      if (document.hidden) return later(visit, 20000);
      const stop = rand(18, 66);
      const walkIn = (stop + 20) * 90;
      setPhase("in");
      setX(-20);
      setMs(0);
      // next frame: start walking to the spot
      later(() => {
        setMs(walkIn);
        setX(stop);
      }, 60);
      later(() => {
        const choices = ACTS.filter((a) => a !== lastAct.current);
        const next = choices[Math.floor(Math.random() * choices.length)];
        lastAct.current = next;
        setAct(next);
        setPhase("stay");
        later(() => {
          const walkOut = (120 - stop) * 90;
          setPhase("out");
          setMs(walkOut);
          setX(120);
          later(() => {
            setPhase("off");
            later(visit, rand(55000, 110000));
          }, walkOut + 100);
        }, STAY[next] ?? 8000);
      }, walkIn + 120);
    };

    later(visit, now ? 400 : rand(22000, 40000));
    const list = timers.current;
    return () => {
      list.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      setPhase("off");
    };
  }, [catOn]);

  if (!catOn || phase === "off") return null;
  const walking = phase !== "stay";
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed z-30 w-24 sm:w-32"
      style={{
        left: `${x}vw`,
        bottom: current ? "calc(7.5rem + 2px)" : "0.25rem",
        transition: `left ${ms}ms linear, bottom 500ms ease`,
      }}
    >
      <div className={walking ? "cat-stroll-bob" : ""}>
        <ChibiCat coat="calico" pose={walking ? "walk" : act} className="w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]" />
      </div>
    </div>
  );
}
