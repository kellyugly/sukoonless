"use client";

import { useEffect, useState } from "react";

const KEY = "sukoonless.tv";

/** Android TV and other Android screens with no touch. `?tv=1` forces it for the visit, for trying it on a computer. */
export function isTv(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("tv") === "1") window.sessionStorage.setItem(KEY, "1");
    if (window.sessionStorage.getItem(KEY)) return true;
  } catch {
    /* storage unavailable */
  }
  return /Android/i.test(navigator.userAgent) && navigator.maxTouchPoints === 0;
}

/** False on the server and the first paint, then true on a TV. */
export function useTv(): boolean {
  const [tv, setTv] = useState(false);
  useEffect(() => setTv(isTv()), []);
  return tv;
}
