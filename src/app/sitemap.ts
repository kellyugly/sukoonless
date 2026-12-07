import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { MOOD_IDS } from "@/lib/types";
import { getArticles } from "@/lib/data";

export const dynamic = "force-static";

const PAGES = ["/", "/music/", "/coke-studio/", "/app/", "/dialogues/", "/watch/", "/reads/", "/lighter/", "/whispers/", "/no-contact/", "/tonight/", "/contribute/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...PAGES.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.8 })),
    ...MOOD_IDS.map((id) => ({ url: `${SITE_URL}/mood/${id}/`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...getArticles().map((a) => ({ url: `${SITE_URL}/reads/${a.slug}/`, lastModified: new Date(a.date), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
