"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMood } from "./MoodProvider";
import type { MoodId } from "@/lib/types";
import { loadLocal, saveLocal } from "@/lib/store";

const DISMISS_KEY = "sukoonless.supportCardDismissed";

/** A small, calm note with helplines, shown only while the mood is Grief or Lonely. Dismissible, remembered. */
export function SupportCard({ className = "", mood: forMood }: { className?: string; mood?: MoodId }) {
  const { mood: chosen } = useMood();
  // A mood page passes its own mood; everywhere else the visitor's chosen mood decides.
  const mood = forMood ?? chosen;
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setDismissed(loadLocal<boolean>(DISMISS_KEY, false));
    setReady(true);
  }, []);

  if (!forMood && ready && (mood === "betrayal-anger" || mood === "letting-go")) return <DontSendNudge className={className} />;
  if (!ready || (dismissed && !forMood) || (mood !== "grief" && mood !== "lonely")) return null;

  const link = "text-paper underline decoration-line underline-offset-4 hover:decoration-amber";
  return (
    <div className={`mx-auto max-w-page px-5 ${className}`}>
      <div role="note" className="flex animate-fade-in items-start gap-3 rounded-2xl border border-dusk/40 bg-dusk-soft px-5 py-3.5 text-sm leading-relaxed text-muted">
        <p className="flex-1">
          If tonight feels heavier than the blues: India Tele-MANAS{" "}
          <a href="tel:14416" className={link}>
            14416
          </a>{" "}
          · US{" "}
          <a href="tel:988" className={link}>
            988
          </a>{" "}
          ·{" "}
          <a href="https://findahelpline.com" target="_blank" rel="noreferrer" className={link}>
            findahelpline.com
          </a>
        </p>
        <button
          type="button"
          onClick={() => {
            setDismissed(true);
            saveLocal(DISMISS_KEY, true);
          }}
          aria-label="Dismiss this note"
          className="-mr-1 shrink-0 cursor-pointer rounded-full px-1.5 text-base leading-none text-faint hover:text-paper"
        >
          ×
        </button>
      </div>
    </div>
  );
}

/** For Betrayal & Anger and Letting Go: a quiet pointer to "Don't send it". */
function DontSendNudge({ className = "" }: { className?: string }) {
  return (
    <div className={`mx-auto max-w-page px-5 ${className}`}>
      <p className="animate-fade-in rounded-2xl border border-line/70 bg-night-2/60 px-5 py-3.5 text-sm leading-relaxed text-muted">
        Something you want to say to them? Write it somewhere safe first.{" "}
        <Link href="/no-contact/#dont-send" className="text-paper underline decoration-line underline-offset-4 hover:decoration-amber">
          Don&apos;t send it
        </Link>
      </p>
    </div>
  );
}
