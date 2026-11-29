import type { Metadata } from "next";
import { getMovies } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { WatchFeed } from "@/components/Feeds";

export const metadata: Metadata = {
  title: "Watchlist",
  description: "Heartbreak films and series from Bollywood, Hollywood and international OTT, with spoiler-free notes.",
};

export default function WatchPage() {
  return (
    <>
      <PageIntro eyebrow="Watchlist" title="Films and series for when you need company." cat={{ pose: "loaf", coat: "white" }}>
        Bollywood, Hollywood and the best of international streaming. Honest, spoiler-free notes.
        Streaming platforms change by country — tap “Where in my country” to check.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <WatchFeed movies={getMovies()} />
      </section>
    </>
  );
}
