"use client";

/**
 * Every so often a little calico wanders along the bottom of the screen. She walks in with a
 * real stride (her paws stay planted as she moves, so she never glides), eases to a stop,
 * plays with her ball, naps, drinks or pounces, then sets off again and walks away.
 * She never blocks a tap, stays above the music player, sleeps for reduced-motion visitors,
 * and goes away with "Let the cat nap" in the footer. Add ?cat=now to see her straight away.
 */
import { useEffect, useRef, useState } from "react";
import { ChibiCat, ChibiWalk, WALK, type ChibiPose } from "./ChibiCat";
import { usePrefs } from "./Prefs";
import { usePlayer } from "./Player";
import { isTv } from "@/lib/tv";

const ACTS: ChibiPose[] = ["play", "loaf", "drink", "pounce"];
const STAY: Record<string, number> = { play: 9000, loaf: 16000, drink: 8000, pounce: 6000 };
const CYCLE = 0.8; // seconds per full stride cycle
const VIEW_W = 250; // the drawing's width in its own units
const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Mode = "off" | "walk" | "stay";

interface Frame {
  mode: Mode;
  x: number; // px from the left edge
  phase: number;
  amount: number;
  dir: 1 | -1;
  act: ChibiPose;
}

export function CalicoStroll() {
  const { catOn } = usePrefs();
  const { current } = usePlayer();
  const [f, setF] = useState<Frame>({ mode: "off", x: -200, phase: 0, amount: 0, dir: 1, act: "play" });
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!catOn || isTv()) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timers: number[] = [];
    let raf = 0;
    let alive = true;
    const later = (fn: () => void, t: number) => timers.push(window.setTimeout(fn, t));
    let lastAct: ChibiPose | null = null;

    /** Walk from `from` towards `to` (px). Eases in, and eases out if `stop` is true. */
    const walk = (from: number, to: number, dir: 1 | -1, stop: boolean, done: () => void) => {
      let x = from;
      let phase = Math.random();
      let k = 0;
      let prev = performance.now();
      // Next frame: the screen's own refresh, with a timer as a backup where frames are held back.
      const next = () => {
        let fired = false;
        const go = () => {
          if (fired) return;
          fired = true;
          cancelAnimationFrame(raf);
          window.clearTimeout(backup);
          step(performance.now());
        };
        raf = requestAnimationFrame(go);
        const backup = window.setTimeout(go, 60);
        timers.push(backup);
      };
      const step = (now: number) => {
        if (!alive) return;
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        const w = boxRef.current?.offsetWidth || 128;
        const full = ((WALK.stride / (WALK.duty * CYCLE)) * w) / VIEW_W; // px per second at full stride
        const left = Math.abs(to - x);
        // aim for full stride, but slow down near the spot she means to stop at
        const want = stop ? Math.min(1, left / (full * 0.8)) : 1;
        k += (want - k) * Math.min(1, dt * (want > k ? 1.8 : 4));
        phase = (phase + dt / CYCLE) % 1;
        x += dir * full * k * dt;
        const arrived = stop ? left < 1.5 && k < 0.06 : dir > 0 ? x > to : x < to;
        setF((o) => ({ ...o, mode: "walk", x, phase, amount: k, dir }));
        if (arrived) return done();
        next();
      };
      next();
    };

    const visit = () => {
      if (!alive) return;
      if (document.hidden) return later(visit, 20000);
      const vw = window.innerWidth;
      const w = boxRef.current?.offsetWidth || (vw < 640 ? 96 : 128);
      const dir: 1 | -1 = Math.random() < 0.5 ? 1 : -1;
      const start = dir > 0 ? -w - 10 : vw + 10;
      const spot = rand(0.16, 0.72) * (vw - w);
      const end = dir > 0 ? vw + 10 : -w - 10;
      walk(start, spot, dir, true, () => {
        const choices = ACTS.filter((a) => a !== lastAct);
        const act = choices[Math.floor(Math.random() * choices.length)];
        lastAct = act;
        setF((o) => ({ ...o, mode: "stay", act, amount: 0 }));
        later(() => {
          walk(spot, end, dir, false, () => {
            setF((o) => ({ ...o, mode: "off" }));
            later(visit, rand(55000, 110000));
          });
        }, STAY[act] ?? 8000);
      });
    };

    const now = new URLSearchParams(window.location.search).get("cat") === "now";
    later(visit, now ? 400 : rand(22000, 40000));
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      setF((o) => ({ ...o, mode: "off" }));
    };
  }, [catOn]);

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none fixed left-0 z-30 w-24 sm:w-32"
      style={{
        transform: `translateX(${f.x}px)`,
        bottom: current ? "calc(7.5rem + 2px)" : "0.25rem",
        transition: "bottom 500ms ease",
        visibility: catOn && f.mode !== "off" ? "visible" : "hidden",
      }}
    >
      <div style={{ transform: f.dir < 0 ? "scaleX(-1)" : undefined }}>
        {f.mode === "stay" ? (
          <div key={f.act} className="animate-fade-in">
            <ChibiCat coat="calico" pose={f.act} className="w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]" />
          </div>
        ) : (
          <ChibiWalk coat="calico" phase={f.phase} amount={f.amount} className="w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]" />
        )}
      </div>
    </div>
  );
}
