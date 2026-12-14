"use client";

/**
 * Registers the offline helper and, on a visitor's second visit, offers once to keep
 * Sukoonless on the home screen. Everything is remembered in this browser only.
 */
import { useEffect, useState } from "react";
import { loadLocal, saveLocal } from "@/lib/store";
import { usePlayer } from "./Player";
import { isTv } from "@/lib/tv";

const VISITS = "sukoonless.visits";
const DISMISSED = "sukoonless.installDismissed";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function InstallCard() {
  const [show, setShow] = useState(false);
  const [ios, setIos] = useState(false);
  const [prompt, setPrompt] = useState<PromptEvent | null>(null);
  const { current } = usePlayer();

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const sw = navigator.serviceWorker;
      const hadController = !!sw.controller;
      sw.register("/sw.js", { updateViaCache: "none" })
        .then((reg) => {
          // Look for a newer version of the site now, and each time this tab comes back into view.
          reg.update().catch(() => {});
          document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && reg.update().catch(() => {}));
        })
        .catch(() => {});
      // A new version just took over: reload once so the page matches it.
      let reloaded = false;
      sw.addEventListener("controllerchange", () => {
        if (hadController && !reloaded && !(window as unknown as { __sukoonPlaying?: boolean }).__sukoonPlaying) {
          reloaded = true;
          window.location.reload();
        }
      });
    }

    // One visit per browser session.
    let visits = loadLocal<number>(VISITS, 0);
    try {
      if (!window.sessionStorage.getItem(VISITS)) {
        window.sessionStorage.setItem(VISITS, "1");
        visits += 1;
        saveLocal(VISITS, visits);
      }
    } catch {
      /* ignore */
    }

    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    // Inside the iOS or Android app there is nothing to install.
    const inApp = !!(window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
    if (inApp || isTv() || standalone || visits < 2 || loadLocal<boolean>(DISMISSED, false)) return;

    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
    if (isIos) {
      setIos(true);
      setShow(true);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as PromptEvent);
      setShow(true);
    };
    const onInstalled = () => setShow(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    saveLocal(DISMISSED, true);
  };

  if (!show) return null;
  return (
    <div className={`fixed inset-x-0 z-40 flex justify-center px-4 transition-[bottom] duration-500 ${current ? "bottom-60 sm:bottom-40" : "bottom-20 sm:bottom-5"}`}>
      <div role="note" className="flex w-full max-w-md animate-fade-in items-start gap-3 rounded-2xl border border-line bg-night-2/95 p-4 shadow-[0_24px_60px_-20px_#000] backdrop-blur-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="h-11 w-11 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-relaxed text-paper">Keep Sukoonless on your home screen, for the nights you need it.</p>
          {ios && !prompt ? (
            <p className="mt-1.5 text-xs text-muted">Tap Share, then Add to Home Screen</p>
          ) : (
            prompt && (
              <button
                type="button"
                onClick={async () => {
                  await prompt.prompt().catch(() => {});
                  const choice = await prompt.userChoice.catch(() => null);
                  setPrompt(null);
                  if (choice?.outcome === "accepted") setShow(false);
                  else dismiss();
                }}
                className="btn-ghost mt-3 !py-1.5 text-sm"
              >
                Add to home screen
              </button>
            )
          )}
        </div>
        <button type="button" onClick={dismiss} aria-label="Not now" className="-mt-1 -mr-1 shrink-0 cursor-pointer rounded-full px-1.5 text-lg leading-none text-faint hover:text-paper">
          ×
        </button>
      </div>
    </div>
  );
}
