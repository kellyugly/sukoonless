"use client";

import { useState } from "react";

/** On phones, show only the first sentence with a "More" toggle; wider screens show everything. */
export function MoreText({ first, rest }: { first: string; rest: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {first}
      <span className={open ? "" : "max-sm:hidden"}> {rest}</span>{" "}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="cursor-pointer text-base text-paper underline decoration-line underline-offset-4 hover:decoration-amber sm:hidden"
      >
        {open ? "Less" : "More"}
      </button>
    </>
  );
}
