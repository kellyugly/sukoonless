import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getMoodPicks, getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { MusicFeed } from "@/components/Feeds";

export const metadata: Metadata = pageMeta('Music for the hour nobody else is awake', 'Hindi and English songs for heartbreak, grief, loneliness and long nights — sorted by mood, playing right on the page.', { path: '/music/' });

export default function MusicPage() {
  return (
    <>
      <PageIntro eyebrow="Hindi blues, indie & English soul" title="Songs for the hour nobody else is awake." cat={{ pose: "sit", coat: "ginger" }}>
        Five hand-picked songs for every mood — from 3 AM Blues to Homesick — then the full list: Arijit, Jagjit,
        Kishore, Lata, KK, the new indie voices, Coke Studio and English soul. Press play and the rest keep going on
        their own.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <MusicFeed songs={getSongs()} picks={getMoodPicks()} />
      </section>
    </>
  );
}
