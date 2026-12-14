"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Sends one small note per page view to the owner's private visitor log. Respects "Do Not Track". */
export function Tracker() {
  const path = usePathname();
  useEffect(() => {
    try {
      if (path.startsWith("/admin")) return;
      if (navigator.doNotTrack === "1" || localStorage.getItem("sukoonless:notrack") === "1") return;
      let vid = localStorage.getItem("sukoonless:vid");
      if (!vid) {
        vid = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem("sukoonless:vid", vid);
      }
      const body = JSON.stringify({
        vid,
        path: path + location.search,
        ref: document.referrer,
        lang: navigator.language,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        screen: `${screen.width}x${screen.height}`,
      });
      fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
    } catch {
      /* never break the page */
    }
  }, [path]);
  return null;
}
