"use client";

/**
 * Share Sukoonless: WhatsApp, copy link (with a "Copied" toast), X, and the
 * phone's own share sheet where there is one. Always shares the home page.
 */
import { useEffect, useRef, useState } from "react";
import { SITE_URL } from "@/lib/seo";

const URL_TO_SHARE = SITE_URL;
const MESSAGE = "A quiet late-night corner for anyone who's lost their sukoon — songs, film lines, films and gentle reads, all in one place:";

export function ShareButton({ variant = "hero" }: { variant?: "nav" | "hero" | "footer" }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [canNative, setCanNative] = useState(false);
  const [touch, setTouch] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanNative(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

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

  const flash = (s: string) => {
    setToast(s);
    window.setTimeout(() => setToast(null), 1800);
  };

  const native = async () => {
    try {
      await navigator.share({ title: "Sukoonless", text: MESSAGE, url: URL_TO_SHARE });
      setOpen(false);
    } catch {
      /* cancelled */
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(URL_TO_SHARE);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = URL_TO_SHARE;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    flash("Link copied");
    setOpen(false);
  };

  // On phones, go straight to the system share sheet (it already has WhatsApp & co).
  const onMain = () => (touch && canNative ? native() : setOpen((o) => !o));

  const wa = `https://wa.me/?text=${encodeURIComponent(`${MESSAGE} ${URL_TO_SHARE}`)}`;
  const x = `https://twitter.com/intent/tweet?text=${encodeURIComponent(MESSAGE)}&url=${encodeURIComponent(URL_TO_SHARE)}`;

  const btn =
    variant === "nav"
      ? "flex cursor-pointer items-center gap-1.5 rounded-full border border-line px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-paper"
      : variant === "footer"
        ? "btn-ghost !py-1.5 text-xs"
        : "btn-ghost";

  return (
    <div ref={ref} data-tv-hide className="relative inline-block">
      <button type="button" onClick={onMain} aria-haspopup="menu" aria-expanded={open} className={btn} title="Share Sukoonless">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
        </svg>
        <span className={variant === "nav" ? "hidden sm:inline" : ""}>{variant === "hero" ? "Share Sukoonless" : "Share"}</span>
      </button>

      {open && (
        <div
          role="menu"
          className={`absolute z-50 mt-2 w-60 animate-fade-in rounded-2xl border border-line bg-night-2/95 p-2 shadow-[0_24px_60px_-20px_#000] backdrop-blur-md ${
            variant === "nav" ? "right-0" : variant === "footer" ? "bottom-full left-0 mb-2" : "left-0"
          }`}
        >
          <a role="menuitem" href={wa} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-paper hover:bg-white/[0.04]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#7fc59a]" fill="currentColor" aria-hidden>
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2 0-.1-.2-.2-.4-.3Z" />
            </svg>
            WhatsApp
          </a>
          <button role="menuitem" type="button" onClick={copy} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-paper hover:bg-white/[0.04]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-amber" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="9" y="9" width="12" height="12" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
            Copy link
          </button>
          <a role="menuitem" href={x} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-paper hover:bg-white/[0.04]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-paper" fill="currentColor" aria-hidden>
              <path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.5l11.2 14.5Z" />
            </svg>
            Post on X
          </a>
          {canNative && (
            <button role="menuitem" type="button" onClick={native} className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-muted hover:bg-white/[0.04] hover:text-paper">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <circle cx="18" cy="5" r="2.5" />
                <circle cx="6" cy="12" r="2.5" />
                <circle cx="18" cy="19" r="2.5" />
                <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
              </svg>
              More options…
            </button>
          )}
          <p className="mt-1 truncate border-t border-line px-3 pt-2 pb-1 text-[0.7rem] text-faint">{URL_TO_SHARE.replace("https://", "")}</p>
        </div>
      )}

      {toast && (
        <span role="status" className="fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 animate-fade-in rounded-full border border-amber/40 bg-night-2/95 px-4 py-2 text-sm text-paper shadow-lg backdrop-blur">
          {toast} ✓
        </span>
      )}
    </div>
  );
}
