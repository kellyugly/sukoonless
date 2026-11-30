import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getMemes } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { LighterFeed } from "@/components/Feeds";

export const metadata: Metadata = pageMeta('The lighter side', 'Small, kind jokes about the very real nonsense of getting over someone.', { path: '/lighter/' });

export default function LighterPage() {
  return (
    <>
      <PageIntro eyebrow="The lighter side" title="Laughing a little doesn't mean it didn't matter." cat={{ pose: "belly", coat: "grey" }}>
        Small, kind jokes about the very real nonsense of getting over someone. Nobody is the
        punchline but the situation.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <LighterFeed memes={getMemes()} />
      </section>
    </>
  );
}
