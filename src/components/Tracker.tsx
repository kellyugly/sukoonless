"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type UAData = {
  platform?: string;
  mobile?: boolean;
  getHighEntropyValues?: (h: string[]) => Promise<{ model?: string; platformVersion?: string; architecture?: string; uaFullVersion?: string }>;
};

/** A best guess at the iPhone or iPad from its screen, because Apple hides the exact model. */
function appleGuess(): string {
  const w = Math.min(screen.width, screen.height);
  const h = Math.max(screen.width, screen.height);
  const k = `${w}x${h}@${window.devicePixelRatio}`;
  const t: Record<string, string> = {
    "320x568@2": "iPhone SE (1st gen) / 5s",
    "375x667@2": "iPhone 6/7/8 / SE (2nd or 3rd gen)",
    "414x736@3": "iPhone 6/7/8 Plus",
    "375x812@3": "iPhone X / XS / 11 Pro / 12 mini / 13 mini",
    "414x896@2": "iPhone XR / 11",
    "414x896@3": "iPhone XS Max / 11 Pro Max",
    "390x844@3": "iPhone 12 / 13 / 14 / 12 Pro / 13 Pro",
    "428x926@3": "iPhone 12 / 13 Pro Max / 14 Plus",
    "393x852@3": "iPhone 14 Pro / 15 / 15 Pro / 16",
    "430x932@3": "iPhone 14 Pro Max / 15 Plus / 15 Pro Max / 16 Plus",
    "402x874@3": "iPhone 16 Pro / 17",
    "440x956@3": "iPhone 16 Pro Max / 17 Pro Max",
    "768x1024@2": "iPad (older) / iPad mini",
    "810x1080@2": "iPad (9th/10th gen)",
    "820x1180@2": "iPad Air / iPad 10th gen",
    "834x1194@2": "iPad Pro 11-inch",
    "1024x1366@2": "iPad Pro 12.9-inch",
  };
  return t[k] ?? `Apple device (${k})`;
}

/** Sends one small note per page view to the owner's private visitor log. Respects "Do Not Track". */
export function Tracker() {
  const path = usePathname();
  const base = useRef<{ vid: string; path: string; start: number; sent: boolean } | null>(null);
  // time on page: sent when the visitor leaves or hides the page
  useEffect(() => {
    const send = () => {
      const b = base.current;
      if (!b || b.sent) return;
      const dur = Math.round((Date.now() - b.start) / 1000);
      if (dur < 1) return;
      b.sent = true;
      try {
        navigator.sendBeacon("/api/track", JSON.stringify({ ev: "time", vid: b.vid, path: b.path, dur }));
      } catch {}
    };
    const onHide = () => document.visibilityState === "hidden" && send();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", send);
    return () => {
      send();
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", send);
    };
  }, [path]);
  // song plays, sent by the player
  useEffect(() => {
    const on = (e: Event) => {
      try {
        const vid = localStorage.getItem("sukoonless:vid");
        if (!vid || navigator.doNotTrack === "1" || localStorage.getItem("sukoonless:notrack") === "1") return;
        const d = (e as CustomEvent).detail ?? {};
        navigator.sendBeacon("/api/track", JSON.stringify({ ev: "play", vid, path: location.pathname, song: d.song }));
      } catch {}
    };
    window.addEventListener("sukoon:track", on);
    return () => window.removeEventListener("sukoon:track", on);
  }, []);
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        if (path.startsWith("/admin")) return;
        if (navigator.doNotTrack === "1" || localStorage.getItem("sukoonless:notrack") === "1") return;
        let vid = localStorage.getItem("sukoonless:vid");
        const today = new Date().toDateString();
        let first = Number(localStorage.getItem("sukoonless:first") ?? 0);
        let visitNo = Number(localStorage.getItem("sukoonless:visits") ?? 0);
        let ret = false;
        if (!vid) {
          vid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
          localStorage.setItem("sukoonless:vid", vid);
        }
        if (!first) {
          first = Date.now();
          localStorage.setItem("sukoonless:first", String(first));
        }
        // a "visit" is the first page view of a browsing session
        if (!sessionStorage.getItem("sukoonless:in")) {
          sessionStorage.setItem("sukoonless:in", "1");
          visitNo += 1;
          localStorage.setItem("sukoonless:visits", String(visitNo));
          const lastDay = localStorage.getItem("sukoonless:lastday");
          ret = visitNo > 1 && lastDay !== today;
          localStorage.setItem("sukoonless:lastday", today);
        }
        if (!visitNo) visitNo = 1;

        const ua = navigator.userAgent;
        const nav = navigator as Navigator & {
          userAgentData?: UAData;
          deviceMemory?: number;
          connection?: { effectiveType?: string; downlink?: number; saveData?: boolean };
        };
        let model = "";
        let osv = "";
        let arch = "";
        try {
          const hi = await nav.userAgentData?.getHighEntropyValues?.(["model", "platformVersion", "architecture"]);
          model = hi?.model ?? "";
          osv = hi?.platformVersion ?? "";
          arch = hi?.architecture ?? "";
        } catch {}
        if (!model && /iPhone|iPad/.test(ua)) model = appleGuess();
        if (!model && /Macintosh/.test(ua) && navigator.maxTouchPoints > 1) model = appleGuess(); // iPad in desktop mode
        const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
        const mode = /; wv\)/.test(ua) ? "Android app" : standalone ? "home-screen app" : "browser";
        const c = nav.connection;
        if (dead) return;
        const body = JSON.stringify({
          vid,
          path: path + location.search,
          ref: document.referrer,
          lang: navigator.language,
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screen: `${screen.width}x${screen.height}`,
          vp: `${window.innerWidth}x${window.innerHeight}`,
          dpr: window.devicePixelRatio,
          model,
          osv,
          arch,
          mode,
          net: c ? `${c.effectiveType ?? ""}${c.downlink ? ` ${c.downlink}Mbps` : ""}${c.saveData ? " data-saver" : ""}`.trim() : "",
          cpu: navigator.hardwareConcurrency,
          ram: nav.deviceMemory,
          touch: navigator.maxTouchPoints,
          visitNo,
          first,
          ret,
          utm: [new URLSearchParams(location.search).get("utm_source"), new URLSearchParams(location.search).get("utm_campaign")].filter(Boolean).join("/"),
        });
        base.current = { vid, path: path + location.search, start: Date.now(), sent: false };
        fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
      } catch {
        /* never break the page */
      }
    })();
    return () => {
      dead = true;
    };
  }, [path]);
  return null;
}
