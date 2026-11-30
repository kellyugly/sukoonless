import type { Metadata } from "next";
import { LofiScene } from "@/components/LofiScene";
import { SukoonMark } from "@/components/Welcome";

export const metadata: Metadata = { title: "Share card", robots: { index: false, follow: false } };

/**
 * The 1200×630 picture used when a Sukoonless link is shared. It's screenshotted
 * into /public/og.png; this page only exists so the card can be regenerated.
 */
export default function OgCard() {
  return (
    <div className="fixed inset-0 z-[100] flex h-[630px] w-[1200px] items-center overflow-hidden bg-night" style={{ background: "radial-gradient(70rem 40rem at 30% 50%, #2a201b 0%, #111215 60%)" }}>
      <div className="h-[630px] w-[520px] shrink-0 overflow-hidden">
        <LofiScene className="w-[520px] -translate-y-[16px]" />
      </div>
      <div className="flex-1 pr-16 pl-14">
        <p className="eyebrow !text-[0.95rem]">A late-night refuge · no login</p>
        <p className="mt-5 [&_.text-display]:text-[6.5rem]">
          <SukoonMark size="xl" />
        </p>
        <p className="mt-6 max-w-[34rem] text-[1.7rem] leading-snug text-muted">No noise. Just the blues, the stories, and a place to sit with it.</p>
        <p className="mt-8 font-serif text-xl text-amber/90 italic">sukoonless.vercel.app</p>
      </div>
    </div>
  );
}
