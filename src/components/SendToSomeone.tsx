"use client";

/**
 * "Send this to someone": a small sheet that turns a song or a line, plus an optional note,
 * into a /for-you/ link. Nothing is stored anywhere; the note travels inside the link itself.
 */
import { useEffect, useRef, useState } from "react";

const MAX_NOTE = 200;
const MAX_FROM = 40;

export function SendButton({ id, title }: { id: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        data-tv-hide
        type="button"
        onClick={() => setOpen(true)}
        className="pill-cat cursor-pointer rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-amber/50 hover:text-paper"
      >
        Send this to someone
      </button>
      {open && <SendSheet id={id} title={title} onClose={() => setOpen(false)} />}
    </>
  );
}

function SendSheet({ id, title, onClose }: { id: string; title: string; onClose: () => void }) {
  const [note, setNote] = useState("");
  const [from, setFrom] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCanShare(!!navigator.share && !!window.matchMedia?.("(pointer: coarse)").matches);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boxRef.current?.querySelector("textarea")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const make = (e: React.FormEvent) => {
    e.preventDefault();
    const p = new URLSearchParams({ s: id });
    if (note.trim()) p.set("m", note.trim().slice(0, MAX_NOTE));
    if (from.trim()) p.set("f", from.trim().slice(0, MAX_FROM));
    setLink(`${window.location.origin}/for-you/?${p.toString()}`);
  };

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = link;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    if (!link) return;
    try {
      await navigator.share({ text: `${from.trim() ? `${from.trim()} sent you something on Sukoonless` : "Something for you, from Sukoonless"}`, url: link });
    } catch {
      /* closed the sheet */
    }
  };

  const field =
    "mt-1.5 w-full rounded-xl border border-line bg-night px-4 py-3 text-paper placeholder:text-faint focus:border-dusk focus:outline-none";

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label="Send this to someone"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md animate-fade-in rounded-t-3xl border border-line bg-night-2 p-6 shadow-[0_24px_60px_-20px_#000] sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="eyebrow">Send this to someone</p>
            <p className="mt-2 truncate font-serif text-xl text-paper">{title}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mt-1 -mr-1 cursor-pointer rounded-full px-1.5 text-xl leading-none text-faint hover:text-paper">
            ×
          </button>
        </div>

        {!link ? (
          <form onSubmit={make} className="mt-5">
            <label className="block text-sm text-muted">
              A few words, if you want (optional)
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, MAX_NOTE))}
                maxLength={MAX_NOTE}
                rows={3}
                className={`${field} resize-none font-serif text-lg`}
              />
            </label>
            <p className="mt-1 text-right text-xs text-faint tabular-nums">
              {note.length}/{MAX_NOTE}
            </p>
            <label className="mt-2 block text-sm text-muted">
              From
              <input value={from} onChange={(e) => setFrom(e.target.value.slice(0, MAX_FROM))} maxLength={MAX_FROM} className={field} placeholder="Optional" />
            </label>
            <button type="submit" className="btn-jazz mt-5 w-full justify-center !pl-6">
              Make the link
            </button>
          </form>
        ) : (
          <div className="mt-5">
            <p className="truncate rounded-xl border border-line bg-night px-4 py-3 text-sm text-muted">{link}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {canShare && (
                <button type="button" onClick={share} className="btn-jazz !pl-6">
                  Send it
                </button>
              )}
              <button type="button" onClick={copy} className="btn-ghost">
                {copied ? "Copied" : "Copy link"}
              </button>
              <button type="button" onClick={() => setLink(null)} className="cursor-pointer text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
                Change the note
              </button>
            </div>
            <p className="mt-4 text-xs text-faint">Anyone with the link can read the note.</p>
          </div>
        )}
      </div>
    </div>
  );
}
