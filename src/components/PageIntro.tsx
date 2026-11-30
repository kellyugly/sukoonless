"use client";

import { LofiCatLoaf, LofiCatSitting, LofiCatBelly, type LofiCoat } from "./LofiCat";

export function PageIntro({
  eyebrow,
  title,
  children,
  cat,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  /** A lo-fi cat beside the heading: sitting, curled up asleep, or belly-up. */
  cat?: { pose: "sit" | "curl" | "belly"; coat?: LofiCoat };
}) {
  return (
    <header className={`mx-auto grid max-w-page items-end gap-10 px-5 pt-14 pb-10 sm:pt-20 sm:pb-12 ${cat ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight text-paper sm:text-6xl">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{children}</div>}
      </div>
      {cat && (
        <div className="relative hidden lg:block" aria-hidden>
          <div className="absolute inset-x-8 bottom-6 h-24 rounded-full bg-amber/15 blur-3xl" />
          {cat.pose === "curl" ? (
            <LofiCatLoaf coat={cat.coat ?? "cream"} className="relative mx-auto w-full max-w-[18rem]" />
          ) : cat.pose === "belly" ? (
            <LofiCatBelly coat={cat.coat ?? "grey"} className="relative mx-auto w-full max-w-[19rem]" />
          ) : (
            <LofiCatSitting coat={cat.coat ?? "cream"} className="relative mx-auto h-60 w-auto" />
          )}
        </div>
      )}
    </header>
  );
}
