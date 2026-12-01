import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageIntro } from "@/components/PageIntro";
import { MOOD_IDS } from "@/lib/types";
import { GITHUB_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta('Contribute', 'Sukoonless is open source. Add a song, a line, a film or a story.', { path: '/contribute/' });

const FILES = [
  { file: "hindi-songs.json", what: "Hindi heartbreak, ghazal and indie tracks", example: `{
  "id": "your-song-id",
  "title": "Song Title",
  "artist": "Singer",
  "album": "Film or Single (Indie)",
  "year": 2020,
  "moods": ["quiet-ache"],
  "whyItHits": "One honest sentence.",
  "youtubeId": "OFFICIAL_ID",
  "spotifyId": "OPTIONAL_22_CHAR_TRACK_ID"
}` },
  { file: "dialogues.json", what: "Lines from films and series (Hindi or English)", example: `{
  "id": "film-short-id",
  "quote": "The line, as spoken.",
  "translation": "English, if not in English",
  "character": "Who says it",
  "title": "Film or Show",
  "year": 2015,
  "language": "Hindi",
  "source": "Bollywood",
  "moods": ["3am-blues"]
}` },
  { file: "movies.json", what: "Films and series for the watchlist", example: "" },
  { file: "articles.json", what: "Reads for Even They Break or Voices & Interviews", example: "" },
  { file: "memes.json", what: "Kind, text-only jokes", example: "" },
];

export default function ContributePage() {
  return (
    <>
      <PageIntro eyebrow="Open source" title="Add something that helped you.">
        Everything on Sukoonless lives in plain, typed JSON files in the <code className="text-paper">data</code>{" "}
        folder. Edit one, open a pull request, and the site rebuilds itself. No database, no accounts.
      </PageIntro>
      <section className="mx-auto max-w-page space-y-10 px-5">
        <div className="grid gap-5 md:grid-cols-2">
          {FILES.map((f) => (
            <div key={f.file} className="card p-6">
              <p className="font-mono text-sm text-amber">data/{f.file}</p>
              <p className="mt-2 text-muted">{f.what}</p>
              {f.example && (
                <pre className="mt-4 overflow-x-auto rounded-lg bg-night p-4 text-xs leading-relaxed text-paper/80">
                  {f.example}
                </pre>
              )}
            </div>
          ))}
        </div>
        <div className="card max-w-3xl p-6">
          <p className="eyebrow">House rules</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">
            <li>Only official uploads (label, studio or artist channels). Never upload audio or video files.</li>
            <li>Moods must be one of: {MOOD_IDS.join(", ")}.</li>
            <li>Stories about real people use only what they&apos;ve said publicly. No speculation, no blame.</li>
            <li>No clichés: no broken-heart clip art, no melodrama. Honest and kind.</li>
            <li>The build checks every entry; if something&apos;s off, it tells you exactly which line.</li>
          </ul>
        </div>
        {GITHUB_URL.startsWith("https://") && <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="text-sm text-paper underline decoration-line underline-offset-4 hover:decoration-amber">View on GitHub ↗</a>}
      </section>
    </>
  );
}
