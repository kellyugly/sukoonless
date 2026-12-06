import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { CokeStudioHub } from "@/components/CokeStudioHub";

export const metadata: Metadata = pageMeta(
  "Coke Studio: Hindi, Bollywood and Pakistani sessions",
  "Coke Studio sessions from India and Pakistan in one place: Hindi folk and Sufi, Bollywood voices and Pakistani classics, sorted by mood and playing on the page.",
  { path: "/coke-studio/" },
);

export default function CokeStudioPage() {
  const songs = getSongs().filter((s) => s.genre === "coke");
  return (
    <>
      <PageIntro eyebrow="Coke Studio" title="Three shores, one stage." cat={{ pose: "curl" }}>
        Hindi folk and Sufi, Bollywood voices, and Pakistani classics, side by side. Pick a side, pick a mood, or let it surprise you.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <CokeStudioHub songs={songs} />
      </section>
    </>
  );
}
