"use client";

import { usePrefs } from "./Prefs";

/** Lets visitors send the roaming cat to sleep (or wake it). */
export function CatToggle() {
  const { catOn, setCatOn } = usePrefs();
  return (
    <button type="button" onClick={() => setCatOn(!catOn)} className="cursor-pointer underline decoration-line underline-offset-4 hover:text-paper">
      {catOn ? "Let the cat nap (hide it)" : "Wake the cat"}
    </button>
  );
}
