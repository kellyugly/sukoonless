import type { Metadata } from "next";
import { getMemes } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { LighterFeed } from "@/components/Feeds";

export const metadata: Metadata = {
  title: "The Lighter Side",
  description: "Small, kind jokes for the heavy nights.",
};

export default function LighterPage() {
  return (
    <>
      <PageIntro eyebrow="The lighter side" title="Laughing a little doesn't mean it didn't matter." cat={{ pose: "curl", coat: "ginger" }}>
        Small, kind jokes about the very real nonsense of getting over someone. Nobody is the
        punchline but the situation.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <LighterFeed memes={getMemes()} />
      </section>
    </>
  );
}
