import Link from "next/link";
import { SleepingCat } from "./Cat";
import { CatToggle } from "./CatToggle";
import { SukoonReturns } from "./Welcome";
import { ShareButton } from "./Share";
import { GITHUB_URL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="relative mt-28 border-t border-line/60">
      <SleepingCat className="pointer-events-none absolute -top-[101px] right-[12%] h-auto w-32" />
      <div className="mx-auto grid max-w-page gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl">Sukoonless</p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            No noise. Songs, film lines and stories for every quiet hour.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            <em className="text-paper">Sukoon</em> means peace — the calm after a storm. This is a place for people who
            have lost theirs, to sit a while until some of it comes back.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <ShareButton variant="footer" />
            <Link href="/#why-i-built-this" className="text-xs text-muted underline decoration-line underline-offset-4 hover:text-paper">
              Why I built this
            </Link>
          </div>
          <p className="mt-6 text-xs leading-relaxed text-faint">
            Open source and community-curated. No accounts, no tracking walls. The owner keeps a private log of visits (page, rough city, device, where you came from) to see what helps; no name, email or exact location, and it is off if your browser sends Do Not Track. Songs and clips play
            through official YouTube embeds; nothing is hosted here.
          </p>
        </div>

        <div>
          <p className="eyebrow">Wander</p>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-muted">
            <li><Link className="hover:text-paper" href="/music/">Music library</Link></li>
            <li><Link className="hover:text-paper" href="/coke-studio/">Coke Studio</Link></li>
            <li data-tv-hide><Link className="hover:text-paper" href="/app/">Get the phone app</Link></li>
            <li><Link className="hover:text-paper" href="/dialogues/">Dialogues Vault</Link></li>
            <li><Link className="hover:text-paper" href="/watch/">Watchlist</Link></li>
            <li><Link className="hover:text-paper" href="/reads/">Read &amp; Reflect</Link></li>
            <li><Link className="hover:text-paper" href="/reads/?tab=books">Bookshelf &amp; podcasts</Link></li>
            <li><Link className="hover:text-paper" href="/lighter/">The Lighter Side</Link></li>
            <li><Link className="hover:text-paper" href="/whispers/">Whispers wall</Link></li>
            <li><Link className="hover:text-paper" href="/no-contact/">No-contact counter</Link></li>
            <li><Link className="hover:text-paper" href="/contribute/">Contribute</Link></li>
            {GITHUB_URL.startsWith("https://") && <li><a className="hover:text-paper" href={GITHUB_URL} target="_blank" rel="noreferrer">View on GitHub ↗</a></li>}
          </ul>
        </div>

        <div>
          <p className="eyebrow">If it&apos;s more than the blues</p>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Heartbreak can tip into something heavier. Talking to someone helps.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted">
            <li>India: Tele-MANAS <span className="text-paper">14416</span></li>
            <li>US: <span className="text-paper">988</span> Suicide &amp; Crisis Lifeline</li>
            <li>
              Elsewhere:{" "}
              <a className="text-paper underline decoration-line underline-offset-4 hover:decoration-amber" href="https://findahelpline.com" target="_blank" rel="noreferrer">
                findahelpline.com
              </a>
            </li>
          </ul>
        </div>
      </div>
      <SukoonReturns />
      <div className="mx-auto max-w-page px-5 pb-10 text-xs text-faint">
        Quotes and clips belong to their creators and are shared for commentary. The cats are original drawings made for
        Sukoonless. Night-jazz mixes play from their creators&apos; own channels. Made with care, at night.{" "}
        <CatToggle />
      </div>
    </footer>
  );
}
