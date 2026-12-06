import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getSongs } from "@/lib/data";
import { PageIntro } from "@/components/PageIntro";
import { CokeStudioHub } from "@/components/CokeStudioHub";
import { FromTheFilms } from "@/components/FromTheFilms";

export const metadata: Metadata = pageMeta(
  "Coke Studio: Hindi, Bollywood and Pakistani sessions",
  "Coke Studio sessions from India and Pakistan in one place: Hindi folk and Sufi, Bollywood voices and Pakistani classics, sorted by mood and playing on the page.",
  { path: "/coke-studio/" },
);

export default function CokeStudioPage() {
  const all = getSongs();
  const songs = all.filter((s) => s.genre === "coke");
  // Film songs that sit beside the sessions: Mohammed Irfan's Banjaara leads, then film songs by singers who also appear on the shelf.
  const names = (a: string) => a.split(/,|&| x | and /).map((n) => n.trim().toLowerCase()).filter((n) => n.length > 3);
  const cokeVoices = new Set(songs.flatMap((s) => names(s.artist)));
  const lead = all.find((s) => s.id === "banjaara");
  const seen = new Set<string>(lead ? names(lead.artist) : []);
  const related = all
    .filter((s) => s.genre === "film" && s.embedOk && s.id !== "banjaara" && names(s.artist).some((n) => cokeVoices.has(n)))
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    .filter((s) => {
      const key = names(s.artist)[0];
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 7);
  const films = [...(lead ? [lead] : []), ...related];
  return (
    <>
      <PageIntro eyebrow="Coke Studio" title="Three shores, one stage." cat={{ pose: "curl" }}>
        Hindi folk and Sufi, Bollywood voices, and Pakistani classics, side by side. Pick a side, pick a mood, or let it surprise you.
      </PageIntro>
      <section className="mx-auto max-w-page px-5">
        <CokeStudioHub songs={songs} />
      </section>
      <FromTheFilms songs={films} />
    </>
  );
}
