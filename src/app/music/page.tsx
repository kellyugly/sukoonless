import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMeta } from "@/lib/seo";
import { getMoodPicks, getSongs } from "@/lib/data";
import { SupportCard } from "@/components/SupportCard";
import { Library } from "@/components/Library";

export const metadata: Metadata = pageMeta('Music for the hour nobody else is awake', 'Hindi and English songs for heartbreak, grief, loneliness and long nights — sorted by mood, playing right on the page.', { path: '/music/' });

export default function MusicPage() {
  return (
    <>
      <header className="mx-auto max-w-page px-5 pt-8 pb-5 sm:pt-12">
        <h1 className="font-serif text-4xl text-paper">Music</h1>
        <p className="mt-2 text-muted">Pick a collection and press play. The rest keep going on their own.</p>
      </header>
      <SupportCard className="mb-5" />
      <section className="mx-auto max-w-page px-5">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Library songs={getSongs()} picks={getMoodPicks()} />
        </Suspense>
      </section>
    </>
  );
}
