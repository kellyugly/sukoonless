import type { Metadata } from "next";
import { LofiScene } from "@/components/LofiScene";

export const metadata: Metadata = { title: "Status card", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return [{ n: "1" }, { n: "2" }, { n: "3" }];
}

const CARDS: Record<string, { top: string; line: string; chips: string[] }> = {
  "1": { top: "Can't sleep?", line: "Pick a mood. Press play.", chips: ["3 AM Blues", "Sukoon", "Nostalgia"] },
  "2": { top: "Coke Studio · lo-fi · jazz · rain", line: "One quiet corner. No ads, no login.", chips: ["Hindi", "Pakistani", "Instrumental"] },
  "3": { top: "Songs, film lines and stories", line: "for every quiet hour.", chips: ["Unwind", "Solitude", "Settling down"] },
};

/** 1080×1920 pictures for WhatsApp Status. They are screenshotted into the share folder; this page only exists to make them. */
export default async function StatusCard({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const c = CARDS[n] ?? CARDS["1"];
  return (
    <div className="fixed inset-0 z-[100] flex h-[1920px] w-[1080px] flex-col items-center overflow-hidden px-16 pt-24 text-center" style={{ background: "radial-gradient(60rem 50rem at 50% 38%, #2a201b 0%, #111215 62%)" }}>
      <p className="eyebrow !text-[1.4rem]">sukoonless</p>
      <p className="mt-14 font-serif text-[5.5rem] leading-[1.05] text-paper">{c.top}</p>
      <p className="mt-6 font-serif text-[4.2rem] leading-tight text-amber italic">{c.line}</p>
      <div className="mt-14 w-[900px] overflow-hidden rounded-[3rem] border border-line shadow-[0_60px_160px_-60px_#000]">
        <LofiScene className="block w-full" />
      </div>
      <div className="mt-12 flex gap-5">
        {c.chips.map((x) => (
          <span key={x} className="rounded-full border border-amber/50 bg-amber/10 px-8 py-3 text-[1.8rem] text-paper">
            {x}
          </span>
        ))}
      </div>
      <p className="mt-auto pb-24 font-serif text-[3rem] text-paper">sukoonless.vercel.app</p>
    </div>
  );
}
