import type { Metadata } from "next";
import { getShelf } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { Bookshelf } from "@/components/Shelf";

export const metadata: Metadata = {
  title: "Bookshelf & podcasts",
  description: "Books, poetry, essays and podcasts for heartbreak, grief, loneliness and burnout — sorted by mood, in Hindi and English.",
};

export default function ShelfPage() {
  return (
    <>
      <PageIntro eyebrow="Bookshelf & podcasts" title="Something to hold when the night is long." cat={{ pose: "loaf" }}>
        Novels, poems, essays and podcasts that have kept people company through heartbreak, grief, loneliness and
        burnout — in Hindi and English. Every note is ours; every link goes to a library or a podcast app, never a shop.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <Bookshelf items={getShelf()} />
      </section>
    </>
  );
}
