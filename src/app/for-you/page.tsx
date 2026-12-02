import type { Metadata } from "next";
import { getDialogues, getSongs } from "@/lib/data";
import { ForYou } from "@/components/ForYou";

export const metadata: Metadata = {
  title: "Someone thought of you tonight",
  description: "A song or a line, sent with care through Sukoonless.",
  robots: { index: false, follow: false },
};

export default function ForYouPage() {
  return <ForYou songs={getSongs()} dialogues={getDialogues()} />;
}
