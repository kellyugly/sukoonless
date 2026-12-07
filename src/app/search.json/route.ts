import { getDialogues, getSongs } from "@/lib/data";

/** The search box's index, written once at build time and fetched only when someone searches. */
export const dynamic = "force-static";

export function GET() {
  return Response.json({
    songs: getSongs().map(({ whyItHits: _why, spotifyId: _sp, featured: _f, views: _v, ...s }) => s),
    lines: getDialogues().map((d) => ({ id: d.id, quote: d.quote, translation: d.translation, character: d.character, title: d.title })),
  });
}
