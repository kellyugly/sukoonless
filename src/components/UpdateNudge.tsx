"use client";

import { useEffect, useState } from "react";

const KEY = "sukoonless:update-nudge-1";

/** Only for people on the OLD Android app (it has no background playback): a one-time, dismissible note on how to update. */
export function UpdateNudge() {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    try {
      const inAndroidApp = /Android/.test(navigator.userAgent) && /; wv\)/.test(navigator.userAgent);
      const isNew = !!(window as unknown as { SukoonAndroid?: unknown }).SukoonAndroid;
      if (inAndroidApp && !isNew && !localStorage.getItem(KEY)) setShow(true);
    } catch {
      /* ignore */
    }
  }, []);
  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  };
  return (
    <div role="dialog" aria-label="App update" className="fixed inset-x-3 bottom-20 z-[60] rounded-2xl border border-line bg-night-2/95 p-4 shadow-2xl backdrop-blur-lg sm:mx-auto sm:max-w-md">
      <p className="font-serif text-lg text-paper">A better app is ready</p>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        The new version keeps your music playing when you lock the phone or switch apps. To get it: open Chrome, go to <span className="text-paper">sukoonless.vercel.app/app</span>, tap Download, then install over this one. Your favourites stay.
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="btn-jazz !py-2"
          onClick={() => {
            navigator.clipboard?.writeText("https://sukoonless.vercel.app/app/").then(() => setCopied(true)).catch(() => {});
          }}
        >
          {copied ? "Link copied. Paste it in Chrome" : "Copy the link"}
        </button>
        <button type="button" className="btn-ghost !py-2" onClick={close}>
          Later
        </button>
      </div>
    </div>
  );
}
