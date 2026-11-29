import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { NoContactCounter } from "@/components/NoContact";

export const metadata: Metadata = {
  title: "No-contact counter",
  description: "Days since you last texted them. Kept privately in your browser, with gentle notes at milestones.",
};

export default function NoContactPage() {
  return (
    <>
      <PageIntro eyebrow="No-contact counter" title="One day at a time. We'll count with you.">
        Days since you last texted them, with small notes along the way. It lives only in this browser — no account, no
        one else can see it.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <NoContactCounter />
      </section>
    </>
  );
}
