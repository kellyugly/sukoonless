import type { Metadata } from "next";
import { getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { MusicFeed } from "@/components/Feeds";

export const metadata: Metadata = {
  title: "Hindi Blues & Heartbreak Music",
  description: "Curated Hindi heartbreak, ghazal and indie tracks, each with an honest note on why it hits.",
};

export default function MusicPage() {
  return (
    <>
      <PageIntro eyebrow="Hindi blues, English soul & night jazz" title="Songs for the hour nobody else is awake." cat={{ pose: "sit", coat: "ginger" }}>
        Arijit, Jagjit, Kishore, Lata, KK and the new indie voices — plus Coke Studio, English soul and blues, and long
        cat-jazz mixes for 3 AM. Every song here is checked to play right on this page; press play and the rest keep
        going on their own.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <MusicFeed songs={getSongs()} />
      </section>
    </>
  );
}
