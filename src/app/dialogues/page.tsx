import type { Metadata } from "next";
import { getDialogues } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { DialoguesVault } from "@/components/Feeds";

export const metadata: Metadata = {
  title: "Global Dialogues Vault",
  description: "Heartbreak lines from Bollywood, Hollywood and OTT series. Copy, share, or watch the scene.",
};

export default function DialoguesPage() {
  return (
    <>
      <PageIntro eyebrow="Global dialogues vault" title="The lines that said it better than we could." cat={{ pose: "sit" }}>
        From Varanasi ghats to a Montauk beach. Filter by language, where it&apos;s from, and how
        you feel. Copy one for a story, or send it to someone who&apos;ll understand.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <DialoguesVault dialogues={getDialogues()} />
      </section>
    </>
  );
}
