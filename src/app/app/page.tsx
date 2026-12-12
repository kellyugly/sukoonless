import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = pageMeta(
  "Get Sukoonless on your phone",
  "Install Sukoonless on Android, or add it to your iPhone home screen.",
  { path: "/app/" },
);

export default function AppPage() {
  return (
    <>
      <PageIntro eyebrow="On your phone" title="Keep a little sukoon in your pocket." cat={{ pose: "sit" }}>
        The same songs, lines and reads, one tap away. You will need the internet to load pages and play music.
      </PageIntro>
      <section className="mx-auto grid max-w-page gap-6 px-5 md:grid-cols-2">
        <div className="card p-7">
          <p className="eyebrow">Android</p>
          <h2 className="mt-3 font-serif text-3xl text-paper">Install the app</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">An early test version, not yet on Google Play.</p>
          <a href="/downloads/sukoonless.apk" download="sukoonless.apk" className="btn-jazz mt-5 !pl-6">
            Download for Android
          </a>
          <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
            <li>Open this page on your Android phone and tap the button.</li>
            <li>Open the downloaded file.</li>
            <li>If the phone asks, allow your browser to install unknown apps, then tap Install.</li>
          </ol>
        </div>
        <div className="card p-7">
          <p className="eyebrow">iPhone and iPad</p>
          <h2 className="mt-3 font-serif text-3xl text-paper">Get the app</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">The App Store version is coming. Until then, add it to your Home Screen for the cat icon and a full-screen app today.</p>
          <span aria-disabled="true" className="btn-jazz mt-5 !pl-6 cursor-default opacity-60">
            App Store · coming soon
          </span>
          <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
            <li>Open sukoonless.vercel.app in Safari.</li>
            <li>Tap the Share button (the square with an arrow).</li>
            <li>Choose “Add to Home Screen”, then “Add”.</li>
          </ol>
        </div>
      </section>
    </>
  );
}
