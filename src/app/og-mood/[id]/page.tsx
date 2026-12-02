import type { Metadata } from "next";
import { MOOD_IDS } from "@/lib/types";
import { moodOf, moodPhrase } from "@/lib/moodPages";
import type { MoodId } from "@/lib/types";
import { LofiCatSitting } from "@/components/LofiCat";
import { SukoonMark } from "@/components/Welcome";

export const metadata: Metadata = { title: "Mood card", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return MOOD_IDS.map((id) => ({ id }));
}

/**
 * The 1200×630 preview for one mood page. Screenshotted into /public/og/mood-<id>.png;
 * this page only exists so those pictures can be made again.
 */
export default async function OgMood({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = moodOf(id);
  if (!m) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex h-[630px] w-[1200px] items-center overflow-hidden"
      style={{ background: "radial-gradient(60rem 36rem at 22% 55%, #2a201b 0%, #111215 62%)" }}
    >
      <div className="flex w-[420px] shrink-0 justify-center pl-10">
        <LofiCatSitting coat="snow" className="h-[400px] w-auto" />
      </div>
      <div className="flex-1 pr-20 pl-8">
        <p className="eyebrow !text-[0.95rem]">Songs, lines and films for</p>
        <p className="mt-5 font-serif text-[4.6rem] leading-[1.05] tracking-tight text-paper">{moodPhrase(m.id as MoodId)}</p>
        <p className="mt-6 max-w-[34rem] font-serif text-[1.9rem] leading-snug text-muted italic">{m.hint}</p>
        <div className="mt-10 flex items-center gap-3">
          <SukoonMark />
          <span className="text-lg text-amber/90">· sukoonless.vercel.app</span>
        </div>
      </div>
    </div>
  );
}
