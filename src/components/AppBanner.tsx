"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SEEN = "sukoonless:app-banner-until";
const NEW_THINGS = ["Music keeps playing when you lock your phone or switch apps", "A small “Playing” note in your notifications", "Your favourites and playlists stay"];

type Mode = "old-app" | "web" | null;

/** A strip at the top of every page about the new Android app. The old app gets a bigger, clearer one, every time it opens. */
export function AppBanner() {
  const [mode, setMode] = useState<Mode>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try {
      const ua = navigator.userAgent;
      const q = new URLSearchParams(location.search).get("appbanner"); // lets the owner preview it: ?appbanner=old or ?appbanner=web
      if (q === "old" || q === "web") return setMode(q === "old" ? "old-app" : "web");
      if (/iPhone|iPad|iPod/.test(ua)) return;
      const isNew = !!(window as unknown as { SukoonAndroid?: unknown }).SukoonAndroid;
      if (isNew) return;
      if (/Android/.test(ua) && /; wv\)/.test(ua)) {
        if (!sessionStorage.getItem("sukoonless:old-app-hide")) setMode("old-app");
        return;
      }
      const until = Number(localStorage.getItem(SEEN) ?? 0);
      if (Date.now() > until) setMode("web");
    } catch {
      /* ignore */
    }
  }, []);
  if (!mode) return null;

  if (mode === "web")
    return (
      <div role="region" aria-label="New Android app" className="border-b border-amber/30 bg-amber-soft px-4 py-2 text-center text-sm text-paper">
        <span className="font-medium">New Android app is ready.</span> <span className="text-paper/80">Music keeps playing with your screen locked.</span>{" "}
        <Link href="/app/" className="ml-1 whitespace-nowrap text-amber underline underline-offset-4">
          Get it
        </Link>
        <button
          type="button"
          aria-label="Hide this"
          className="ml-3 cursor-pointer text-paper/60 hover:text-paper"
          onClick={() => {
            try {
              localStorage.setItem(SEEN, String(Date.now() + 7 * 86400000));
            } catch {}
            setMode(null);
          }}
        >
          ✕
        </button>
      </div>
    );

  return (
    <div role="region" aria-label="Update your app" className="border-b border-amber/40 bg-amber-soft px-4 py-4">
      <div className="mx-auto max-w-2xl">
        <p className="font-serif text-xl text-paper">There&apos;s a new, better Sukoonless app. You&apos;re on the old one.</p>
        <p className="mt-1 text-sm text-paper/80">You don&apos;t need the old app any more. Install the new one over it, which takes about a minute:</p>
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-sm text-paper/90">
          {NEW_THINGS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <ol className="mt-3 list-decimal space-y-0.5 pl-5 text-sm text-paper/90">
          <li>Tap “Copy the link” below.</li>
          <li>Open Chrome and paste it in the address bar.</li>
          <li>Tap Download, open the file, then tap Install or Update.</li>
        </ol>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn-jazz !py-2"
            onClick={() => {
              navigator.clipboard?.writeText("https://sukoonless.vercel.app/app/").then(() => setCopied(true)).catch(() => {});
            }}
          >
            {copied ? "Copied. Now paste it in Chrome" : "Copy the link"}
          </button>
          <button
            type="button"
            className="btn-ghost !py-2"
            onClick={() => {
              try {
                sessionStorage.setItem("sukoonless:old-app-hide", "1");
              } catch {}
              setMode(null);
            }}
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
}
