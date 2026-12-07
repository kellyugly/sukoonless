"use client";

import { useEffect } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
type Dir = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

/** Android TV and other Android screens with no touch. `?tv=1` forces it, for trying it on a computer. */
const isTv = () =>
  new URLSearchParams(window.location.search).get("tv") === "1" || (/Android/i.test(navigator.userAgent) && navigator.maxTouchPoints === 0);

const visible = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  const s = getComputedStyle(el);
  return s.visibility !== "hidden" && s.display !== "none" && s.pointerEvents !== "none";
};

/** The closest focusable thing in the direction pressed: straight ahead beats off to the side. */
function nextIn(dir: Dir, from: DOMRect, current: Element | null): HTMLElement | null {
  const cx = from.left + from.width / 2;
  const cy = from.top + from.height / 2;
  const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
  let best: HTMLElement | null = null;
  let score = Infinity;
  for (const el of Array.from((dialog ?? document).querySelectorAll<HTMLElement>(FOCUSABLE))) {
    if (el === current || !visible(el)) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - cx;
    const dy = r.top + r.height / 2 - cy;
    const ahead = dir === "ArrowDown" ? r.top - from.bottom : dir === "ArrowUp" ? from.top - r.bottom : dir === "ArrowRight" ? r.left - from.right : from.left - r.right;
    const forward = dir === "ArrowDown" ? dy : dir === "ArrowUp" ? -dy : dir === "ArrowRight" ? dx : -dx;
    if (forward <= 4 || ahead < -Math.min(from.width, from.height) / 2) continue;
    const side = dir === "ArrowDown" || dir === "ArrowUp" ? Math.abs(dx) : Math.abs(dy);
    const s = Math.max(0, ahead) + side * (dir === "ArrowDown" || dir === "ArrowUp" ? 0.35 : 3);
    if (s < score) {
      score = s;
      best = el;
    }
  }
  return best;
}

/** Lets a TV remote's arrow keys move around the site. Does nothing on phones and computers. */
export function TvRemote() {
  useEffect(() => {
    if (!isTv()) return;
    document.documentElement.classList.add("tv");
    const onKey = (e: KeyboardEvent) => {
      if (!/^Arrow(Up|Down|Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
      const dir = e.key as Dir;
      const el = document.activeElement as HTMLElement | null;
      // Inside a text box, left and right move the cursor; a list picker keeps its own arrows.
      if (el && (el.tagName === "TEXTAREA" || el.tagName === "SELECT" || (el.tagName === "INPUT" && (dir === "ArrowLeft" || dir === "ArrowRight")))) return;
      const onPage = el && el !== document.body && visible(el);
      const r = onPage ? el.getBoundingClientRect() : null;
      const inView = r && r.bottom > 0 && r.top < window.innerHeight;
      // Nothing selected yet (or it scrolled away): start from the top edge of the screen.
      const from = inView ? r : new DOMRect(0, dir === "ArrowUp" ? window.innerHeight : 0, window.innerWidth, 1);
      const target = nextIn(dir, from, inView ? el : null);
      const far = target && Math.abs(target.getBoundingClientRect().top - from.top) > window.innerHeight;
      e.preventDefault();
      if (target && !far) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" });
      } else if (dir === "ArrowDown" || dir === "ArrowUp") {
        window.scrollBy({ top: (dir === "ArrowDown" ? 1 : -1) * window.innerHeight * 0.6, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}
