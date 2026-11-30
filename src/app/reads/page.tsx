import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { CATEGORY_LABELS, getArticles, getShelf } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { ReadsFeed } from "@/components/Feeds";

export const metadata: Metadata = pageMeta('Read & reflect', 'Gentle stories about public heartbreak, candid voices on the low parts of life, and a shelf of books and podcasts.', { path: '/reads/' });

export default function ReadsPage() {
  return (
    <>
      <PageIntro eyebrow="Read & reflect" title="Heartbreak spares no one. Here's proof, gently told.">
        Stories about famous people going through very ordinary pain — told around what the tabloids missed — candid
        voices from actors, athletes and founders, and a shelf of books and podcasts for the long nights.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <ReadsFeed articles={getArticles()} categories={CATEGORY_LABELS} shelf={getShelf()} />
      </section>
    </>
  );
}
