import { getArticles, getDialogues, getMemes, getMovies, getSongs } from "@/lib/data";
import { CuratedPreview, Hero, HomeFilterBar, LateNightFeed, MoodBar } from "@/components/Home";
import { CreatorNote, WhySukoonless } from "@/components/Welcome";
import { ContinueListening } from "@/components/Lanes";

export default function HomePage() {
  const songs = getSongs();
  const dialogues = getDialogues();
  const articles = getArticles();

  return (
    <>
      <Hero dialogues={dialogues} songs={songs} />
      <HomeFilterBar songs={songs} dialogues={dialogues} movies={getMovies()} articles={articles} memes={getMemes()} />
      <ContinueListening songs={songs} className="mx-auto max-w-page px-5 pb-14" />
      <MoodBar />
      <CuratedPreview songs={songs} dialogues={dialogues} articles={articles} />
      <section className="mx-auto max-w-page px-5 pt-20">
        <WhySukoonless />
      </section>
      <section className="mx-auto max-w-page px-5 pt-16">
        <CreatorNote />
      </section>
      <LateNightFeed songs={songs} dialogues={dialogues} movies={getMovies()} articles={articles} memes={getMemes()} />
    </>
  );
}
