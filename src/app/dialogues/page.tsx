import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getDialogues } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { SupportCard } from "@/components/SupportCard";
import { DialoguesVault } from "@/components/Feeds";

export const metadata: Metadata = pageMeta('The lines that said it better than we could', 'Heartbreak lines from Bollywood, Hollywood and OTT series. Copy one, share one, or watch the scene.', { path: '/dialogues/' });

export default function DialoguesPage() {
  return (
    <>
      <PageIntro eyebrow="Global dialogues vault" title="The lines that said it better than we could." cat={{ pose: "sit" }}>
        From Varanasi ghats to a Montauk beach. Filter by language, where it&apos;s from, and how
        you feel. Copy one for a story, or send it to someone who&apos;ll understand.
      </PageIntro>
      <SupportCard className="mb-8" />
      <section className="mx-auto max-w-page px-5">
        <DialoguesVault dialogues={getDialogues()} />
      </section>
    </>
  );
}
