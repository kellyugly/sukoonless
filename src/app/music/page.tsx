import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getMoodPicks, getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { SupportCard } from "@/components/SupportCard";
import { MusicFeed } from "@/components/Feeds";
import { MoreText } from "@/components/MoreText";
import { SongsForThisHour } from "@/components/SongsForThisHour";
import { InstrumentalMoods } from "@/components/InstrumentalMoods";

export const metadata: Metadata = pageMeta('Music for the hour nobody else is awake', 'Hindi and English songs for heartbreak, grief, loneliness and long nights — sorted by mood, playing right on the page.', { path: '/music/' });

export default function MusicPage() {
  return (
    <>
      <PageIntro eyebrow="Hindi blues, lo-fi, jazz, Coke Studio & English soul" title="Songs for the hour nobody else is awake." cat={{ pose: "sit" }}>
        <MoreText
          first="Pick a mood or a shelf and press play. The rest keep going on their own."
          rest="Five hand-picked songs for every mood, from Sukoon to Homesick, then the full shelves: ambient and lo-fi, Bollywood, ghazals, Coke Studio (Hindi, Bollywood and Pakistani), indie, blues and a whole jazz corner with vocal, soul, bossa nova and cat-jazz night mixes."
        />
      </PageIntro>
      <InstrumentalMoods songs={getSongs()} className="mb-10" />
      <SongsForThisHour songs={getSongs()} className="mb-10" />
      <SupportCard className="mb-8" />
      <section className="mx-auto max-w-page px-5">
        <MusicFeed songs={getSongs()} picks={getMoodPicks()} />
      </section>
    </>
  );
}
