import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getArticles, getDialogues, getMovies, getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { Tonight } from "@/components/Tonight";

export const metadata: Metadata = pageMeta('Tonight', 'Three small questions, then a little mix to keep you company tonight.', { path: '/tonight/' });

export default function TonightPage() {
  return (
    <>
      <PageIntro eyebrow="Tonight" title="Three small questions. Then something to keep you company." cat={{ pose: "sit" }}>
        You don&apos;t have to know what you need. Answer softly, and we&apos;ll pour you a little mix.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <Tonight songs={getSongs()} dialogues={getDialogues()} movies={getMovies()} articles={getArticles()} />
      </section>
    </>
  );
}
