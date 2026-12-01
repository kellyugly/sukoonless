import { getArticles, getDialogues, getMemes, getMovies, getSongs } from "@/lib/data";
import { CuratedPreview, Hero, LateNightFeed, MoodBar } from "@/components/Home";
import { CreatorNote, WhySukoonless } from "@/components/Welcome";

export default function HomePage() {
  const songs = getSongs();
  const dialogues = getDialogues();
  const articles = getArticles();

  return (
    <>
      <Hero dialogues={dialogues} songs={songs} />
      <MoodBar />
      <CuratedPreview songs={songs} dialogues={dialogues} articles={articles} />
      <LateNightFeed songs={songs} dialogues={dialogues} movies={getMovies()} articles={articles} memes={getMemes()} />
      <section className="mx-auto max-w-page px-5 pt-20">
        <WhySukoonless />
      </section>
      <section className="mx-auto max-w-page px-5 pt-16">
        <CreatorNote />
      </section>
    </>
  );
}
