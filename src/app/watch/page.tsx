import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getMovies } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { SupportCard } from "@/components/SupportCard";
import { WatchFeed } from "@/components/Feeds";

export const metadata: Metadata = pageMeta('Films and series for when you need company', 'Hindi and English films and series for heartbreak and the blues, with honest, spoiler-free notes.', { path: '/watch/' });

export default function WatchPage() {
  return (
    <>
      <PageIntro eyebrow="Watchlist" title="Films and series for when you need company." cat={{ pose: "curl" }}>
        Bollywood, Hollywood and the best of international streaming. Honest, spoiler-free notes.
        Streaming platforms change by country — tap “Where in my country” to check.
      </PageIntro>
      <SupportCard className="mb-8" />
      <section className="mx-auto max-w-page px-5">
        <WatchFeed movies={getMovies()} />
      </section>
    </>
  );
}
