import type { Metadata } from "next";
import { CATEGORY_LABELS, getArticles } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { ReadsFeed } from "@/components/Feeds";

export const metadata: Metadata = {
  title: "Read & Reflect",
  description: "Empathetic stories about public heartbreak, and candid voices on the low parts of life.",
};

export default function ReadsPage() {
  return (
    <>
      <PageIntro eyebrow="Read & reflect" title="Heartbreak spares no one. Here's proof, gently told.">
        Stories about famous people going through very ordinary pain — told around what the
        tabloids missed — and candid voices from actors, athletes and founders.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <ReadsFeed articles={getArticles()} categories={CATEGORY_LABELS} />
      </section>
    </>
  );
}
