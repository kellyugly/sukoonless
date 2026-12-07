"use client";

import { useEffect, useState } from "react";

/** A thin reading-progress bar along the top edge and a back-to-top button once you are well down the page. */
export function ScrollChrome() {
  const [p, setP] = useState(0);
  const [far, setFar] = useState(false);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setP(h > 0 ? Math.min(1, window.scrollY / h) : 0);
      setFar(window.scrollY > 900);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]">
        <div className="h-full origin-left bg-amber/80" style={{ transform: `scaleX(${p})` }} />
      </div>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
        aria-label="Back to top"
        tabIndex={far ? 0 : -1}
        className={`fixed right-4 bottom-24 z-30 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-line bg-night-2/90 text-muted shadow-[0_10px_30px_-10px_#000] backdrop-blur transition-all duration-300 hover:text-paper max-sm:bottom-36 ${
          far ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </button>
    </>
  );
}
