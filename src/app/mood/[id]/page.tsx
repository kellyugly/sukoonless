import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MOOD_IDS, type MoodId } from "@/lib/types";
import { pageMeta } from "@/lib/seo";
import { getArticles, getDialogues, getMoodPicks, getMovies, getSongs } from "@/lib/data";
import { moodOf, moodPhrase, picksFor } from "@/lib/moodPages";
import { PageIntro } from "@/components/PageIntro";
import { SupportCard } from "@/components/SupportCard";
import { ArticleTile, DialogueCard, MovieCard, SongRow } from "@/components/Cards";
import { PlayThese } from "@/components/MoodPage";

export function generateStaticParams() {
  return MOOD_IDS.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const m = moodOf(id);
  if (!m) return {};
  return pageMeta(`Songs, lines and films for ${moodPhrase(m.id as MoodId)}`, m.hint, { path: `/mood/${m.id}/`, image: `/og/mood-${m.id}.png` });
}

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="mt-16 first:mt-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-3xl text-paper">{title}</h2>
        <Link href={href} className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
          See all
        </Link>
      </div>
      {children}
    </section>
  );
}

export default async function MoodPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const m = moodOf(id);
  if (!m) notFound();
  const mood = m.id as MoodId;
  const { songs, dialogues, movies, articles } = picksFor(mood, {
    songs: getSongs(),
    picks: getMoodPicks(),
    dialogues: getDialogues(),
    movies: getMovies(),
    articles: getArticles(),
  });
  const q = `?mood=${mood}`;

  return (
    <>
      <PageIntro eyebrow="A mood" title={m.label} cat={{ pose: mood === "sukoon" || mood === "burnt-out" ? "curl" : "sit" }}>
        {m.hint}
      </PageIntro>
      {(mood === "grief" || mood === "lonely") && <SupportCard mood={mood} className="mb-8" />}
      <div className="mx-auto max-w-page px-5">
        <Section title="Songs" href={`/music/${q}`}>
          <PlayThese songs={songs} />
          <ol className="card mt-5 divide-y divide-line/50 p-2">
            {songs.map((s, i) => (
              <SongRow key={s.id} song={s} queue={songs} n={i + 1} wrapOnPhone />
            ))}
          </ol>
        </Section>
        <Section title="Lines" href={`/dialogues/${q}`}>
          <div className="grid gap-6 md:grid-cols-2">
            {dialogues.map((d) => (
              <DialogueCard key={d.id} d={d} />
            ))}
          </div>
        </Section>
        <Section title="Films and series" href={`/watch/${q}`}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {movies.map((mv) => (
              <MovieCard key={mv.id} m={mv} />
            ))}
          </div>
        </Section>
        {articles.length > 0 && (
          <Section title="Reads" href={`/reads/${q}`}>
            <div className="grid gap-6 md:grid-cols-3">
              {articles.map((a) => (
                <ArticleTile key={a.slug} a={a} />
              ))}
            </div>
          </Section>
        )}
      </div>
    </>
  );
}
