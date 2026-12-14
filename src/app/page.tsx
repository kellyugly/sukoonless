import { getArticles, getDialogues, getSongs } from "@/lib/data";
import { CuratedPreview, Hero } from "@/components/Home";
import { CreatorNote, WhySukoonless } from "@/components/Welcome";
import { SongsForThisHour } from "@/components/SongsForThisHour";
import { BecauseYouPlayed } from "@/components/BecauseYouPlayed";
import { HomeLibrary } from "@/components/HomeLibrary";
import { JumpBackIn } from "@/components/JumpBackIn";
import { NamedMixes, TonightsPick } from "@/components/Featured";

export default function HomePage() {
  const songs = getSongs();
  const dialogues = getDialogues();
  const articles = getArticles();

  return (
    <>
      <Hero dialogues={dialogues} songs={songs} />
      <JumpBackIn songs={songs} className="pt-10" />
      <TonightsPick songs={songs} className="pt-10" />
      <NamedMixes songs={songs} className="pt-12" />
      <HomeLibrary songs={songs} />
      <SongsForThisHour songs={songs} className="pt-6" />
      <BecauseYouPlayed songs={songs} className="pt-6" />
      <CuratedPreview articles={articles} />
      <section className="mx-auto max-w-page px-5 pt-20">
        <WhySukoonless />
      </section>
      <section className="mx-auto max-w-page px-5 pt-16">
        <CreatorNote />
      </section>
    </>
  );
}
