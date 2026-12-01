import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getWhispers } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { SupportCard } from "@/components/SupportCard";
import { WhispersWall } from "@/components/Whispers";
import { getVisitorWhispers } from "@/lib/whispers";

export const metadata: Metadata = pageMeta('Whispers', 'One anonymous line about heartbreak. Read others, leave yours — every whisper is read by a person first.', { path: '/whispers/' });

export default async function WhispersPage() {
  // Approved visitor whispers from the published Google Sheet (empty if the sheet isn't set or can't be read).
  const visitor = await getVisitorWhispers();
  return (
    <>
      <PageIntro eyebrow="The whispers wall" title="Say it once, quietly. Someone else knows exactly what you mean." cat={{ pose: "sit" }}>
        Anonymous one-line confessions about heartbreak. No names, no replies, no likes counted — just a small “I feel
        this” to let someone know they&apos;re not the only one.
      </PageIntro>
      <SupportCard className="mb-8" />
      <section className="mx-auto max-w-page px-5">
        <WhispersWall whispers={getWhispers()} visitor={visitor} />
      </section>
    </>
  );
}
