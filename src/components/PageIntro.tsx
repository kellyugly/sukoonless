"use client";

import { RealCatCurled, RealCatSitting, type RealCoat } from "./RealCat";

export function PageIntro({
  eyebrow,
  title,
  children,
  cat,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  /** A painted cat beside the heading: sitting, or curled up asleep. */
  cat?: { pose: "sit" | "curl"; coat?: RealCoat };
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
          <div className="absolute inset-x-10 bottom-4 h-16 rounded-full bg-amber/10 blur-3xl" />
          {cat.pose === "curl" ? (
            <RealCatCurled coat={cat.coat ?? "black"} className="relative mx-auto w-full max-w-[19rem]" />
          ) : (
            <RealCatSitting coat={cat.coat ?? "black"} className="relative mx-auto h-64 w-auto" />
          )}
        </div>
      )}
    </header>
  );
}
