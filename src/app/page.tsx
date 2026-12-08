import { getArticles, getDialogues, getMemes, getMovies, getSongs } from "@/lib/data";
import { CuratedPreview, Hero, HomeFilterBar, LateNightFeed, MoodBar } from "@/components/Home";
import { CreatorNote, WhySukoonless } from "@/components/Welcome";
import { ContinueListening } from "@/components/Lanes";
import { SiteStats } from "@/components/SiteStats";
import { SongsForThisHour } from "@/components/SongsForThisHour";
import { BecauseYouPlayed } from "@/components/BecauseYouPlayed";
import { InstrumentalMoods } from "@/components/InstrumentalMoods";

export default function HomePage() {
  const songs = getSongs();
  const dialogues = getDialogues();
  const articles = getArticles();
  const movies = getMovies();
  const coke = songs.filter((s) => s.genre === "coke" || !!s.cokeStyle);
  const cokeCount = (st: string) => coke.filter((s) => s.cokeStyle === st).length;

  return (
    <>
      <Hero dialogues={dialogues} songs={songs} />
      <HomeFilterBar songs={songs} dialogues={dialogues} movies={getMovies()} articles={articles} memes={getMemes()} />
      <ContinueListening songs={songs} className="mx-auto max-w-page px-5 pb-14" />
      <BecauseYouPlayed songs={songs} className="pb-14" />
      <MoodBar />
      <SongsForThisHour songs={songs} className="pt-16" />
      <InstrumentalMoods songs={songs} className="pt-16" />
      <SiteStats
        stats={[
          { label: "Songs and mixes", value: songs.length, href: "/music/" },
          { label: "Coke Studio sessions", value: coke.length, href: "/coke-studio/" },
          { label: "Film and series lines", value: dialogues.length, href: "/dialogues/" },
          { label: "Films and series to watch", value: movies.length, href: "/watch/" },
        ]}
        coke={{ hindi: cokeCount("hindi"), bollywood: cokeCount("bollywood"), pakistani: cokeCount("pakistani") }}
      />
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
