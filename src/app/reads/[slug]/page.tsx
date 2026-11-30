import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORY_LABELS, getArticle, getArticles } from "@/lib/data";
import { ArticleTile, MoodTags } from "@/components/Cards";
import { formatDate } from "@/lib/format";
import { hash } from "@/lib/media";
import { YouTubeEmbed } from "@/components/Embeds";
import { MoodArt } from "@/components/Cat";

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return pageMeta(a.title, a.dek, {
    path: `/reads/${a.slug}/`,
    type: "article",
    image: a.videoYoutubeId ? `https://i.ytimg.com/vi/${a.videoYoutubeId}/hqdefault.jpg` : undefined,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const more = getArticles()
    .filter((x) => x.slug !== a.slug)
    .sort((x, y) => Number(y.category === a.category) - Number(x.category === a.category))
    .slice(0, 3);

  return (
    <article className="pt-14 sm:pt-20">
      <header className="mx-auto max-w-read px-5">
        <Link href="/reads/" className="text-sm text-muted hover:text-paper">
          ← Read &amp; Reflect
        </Link>
        <p className="eyebrow mt-10">
          <span className={a.category === "even-they-break" ? "text-amber/90" : "text-dusk"}>
            {CATEGORY_LABELS[a.category].label}
          </span>
          <span className="mx-2 text-faint">/</span>
          {a.subject}
        </p>
        <h1 className="mt-4 font-serif text-4xl leading-tight tracking-tight text-paper sm:text-5xl">{a.title}</h1>
        <p className="mt-5 font-serif text-xl leading-relaxed text-muted italic">{a.dek}</p>
        <p className="mt-6 text-sm text-faint">
          {a.author} · {formatDate(a.date)} · {a.readMinutes} min read
        </p>
      </header>

      <div className="mx-auto mt-10 max-w-3xl px-5">
        {a.videoYoutubeId ? (
          <figure>
            <YouTubeEmbed id={a.videoYoutubeId} title={a.videoLabel ?? a.title} label={a.videoLabel ?? "Watch"} />
            {a.videoLabel && <figcaption className="mt-2 text-xs text-faint">{a.videoLabel}</figcaption>}
          </figure>
        ) : (
          <div className="relative aspect-[21/9] overflow-hidden rounded-xl border border-line">
            <MoodArt seed={hash(a.slug)} className="absolute inset-0 h-full w-full" />
          </div>
        )}
      </div>

      <div className="mx-auto mt-10 max-w-read px-5">
        <div className="space-y-6 font-serif text-[1.15rem] leading-[1.85] text-paper/90">
          {a.body.map((p, i) => (
            <p key={i} className={i === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-6xl first-letter:leading-[0.9] first-letter:text-amber" : ""}>
              {p}
            </p>
          ))}
        </div>

        <MoodTags moods={a.moods} className="mt-10" />

        {a.sources?.length ? (
          <div className="mt-10 rounded-xl border border-line p-5">
            <p className="eyebrow">Drawn from</p>
            <ul className="mt-3 space-y-1.5 text-sm text-muted">
              {a.sources.map((s) => (
                <li key={s.label}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-line underline-offset-4 hover:text-paper">
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-faint">
              Paraphrased from public statements. We don&apos;t speculate beyond what people have chosen to share.
            </p>
          </div>
        ) : null}
      </div>

      <section className="mx-auto mt-24 max-w-page px-5">
        <p className="eyebrow">Keep reading</p>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {more.map((m) => (
            <ArticleTile key={m.slug} a={m} />
          ))}
        </div>
      </section>
    </article>
  );
}
