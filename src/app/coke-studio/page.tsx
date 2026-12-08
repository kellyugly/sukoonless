import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMeta } from "@/lib/seo";
import { getMoodPicks, getSongs } from "@/lib/data";
import { Library } from "@/components/Library";

export const metadata: Metadata = pageMeta(
  "Coke Studio: Hindi, Bollywood and Pakistani sessions",
  "Coke Studio sessions from India and Pakistan in one place: Hindi folk and Sufi, Bollywood voices and Pakistani classics, sorted by mood and playing on the page.",
  { path: "/coke-studio/" },
);

/** The music library, opened on Coke Studio. */
export default function CokeStudioPage() {
  return (
    <>
      <header className="mx-auto max-w-page px-5 pt-8 pb-5 sm:pt-12">
        <h1 className="font-serif text-4xl text-paper">Coke Studio</h1>
        <p className="mt-2 text-muted">Hindi, Bollywood and Pakistani sessions, by season, mood or most watched.</p>
      </header>
      <section className="mx-auto max-w-page px-5">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Library songs={getSongs()} picks={getMoodPicks()} home="coke" />
        </Suspense>
      </section>
    </>
  );
}
