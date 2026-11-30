import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getWhispers } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { WhispersWall } from "@/components/Whispers";

export const metadata: Metadata = pageMeta('Whispers', 'One anonymous line about heartbreak. Read others, leave yours — every whisper is read by a person first.', { path: '/whispers/' });

export default function WhispersPage() {
  return (
    <>
      <PageIntro eyebrow="The whispers wall" title="Say it once, quietly. Someone else knows exactly what you mean." cat={{ pose: "sit", coat: "cream" }}>
        Anonymous one-line confessions about heartbreak. No names, no replies, no likes counted — just a small “I feel
        this” to let someone know they&apos;re not the only one.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <WhispersWall whispers={getWhispers()} />
      </section>
    </>
  );
}
