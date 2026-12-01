import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageIntro } from "@/components/PageIntro";
import { NoContactCounter } from "@/components/NoContact";
import { DontSend } from "@/components/DontSend";

export const metadata: Metadata = pageMeta('No-contact counter', 'Days since you last texted them — kept privately in your browser, with gentle notes at every milestone.', { path: '/no-contact/' });

export default function NoContactPage() {
  return (
    <>
      <PageIntro eyebrow="No-contact counter" title="One day at a time. We'll count with you.">
        Days since you last texted them, with small notes along the way. It lives only in this browser — no account, no
        one else can see it.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <NoContactCounter />
        <DontSend />
      </section>
    </>
  );
}
