import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { SHARE_IMAGE, SITE_URL } from "@/lib/seo";
import { MoodProvider } from "@/components/MoodProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PlayerProvider } from "@/components/Player";
import { PlaylistsProvider } from "@/components/Playlists";
import { PlaylistDialog } from "@/components/PlaylistDialog";
import { AmbienceMixer } from "@/components/AmbienceMixer";
import { Analytics } from "@vercel/analytics/next";
import { Tracker } from "@/components/Tracker";
import { AppBanner } from "@/components/AppBanner";
import { PrefsProvider } from "@/components/Prefs";
import { CalicoStroll } from "@/components/CalicoStroll";
import { InstallCard } from "@/components/InstallCard";
import { CommandPalette } from "@/components/CommandPalette";
import { ScrollChrome } from "@/components/ScrollChrome";
import { TvRemote } from "@/components/TvRemote";
import { TabBar } from "@/components/TabBar";
import { Shortcuts } from "@/components/Shortcuts";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Sukoonless — Songs, film lines and stories for every quiet hour.",
    template: "%s · Sukoonless",
  },
  description:
    "Free, no login. Pick a mood and press play: Hindi and English songs, Coke Studio, lo-fi and jazz, film lines and gentle reads for every quiet hour.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Sukoonless — Songs, film lines and stories for every quiet hour.",
    description: "Pick a mood, press play. Songs, Coke Studio, lo-fi, film lines and stories for every quiet hour. Free, no login.",
    url: "/",
    siteName: "Sukoonless",
    type: "website",
    images: [{ url: SHARE_IMAGE, width: 1200, height: 630, alt: "Sukoonless — a cat by a rainy window, a record playing" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sukoonless — Songs, film lines and stories for every quiet hour.",
    description: "Pick a mood, press play. Free, no login.",
    images: [SHARE_IMAGE],
  },
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Sukoonless", statusBarStyle: "black-translucent" },
  // YouTube's embedded player needs to know which site it's on.
  referrer: "strict-origin-when-cross-origin",
};

export const viewport: Viewport = {
  themeColor: "#111215",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${lora.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-paper focus:px-3 focus:py-2 focus:text-night"
        >
          Skip to content
        </a>
        <PrefsProvider>
          <MoodProvider>
            <PlaylistsProvider>
            <PlayerProvider>
              <AppBanner />
              <SiteHeader />
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteFooter />
              <CalicoStroll />
              <InstallCard />
              <CommandPalette />
              <ScrollChrome />
              <TvRemote />
              <TabBar />
              <Shortcuts />
              <PlaylistDialog />
              <AmbienceMixer />
            </PlayerProvider>
            </PlaylistsProvider>
          </MoodProvider>
        </PrefsProvider>
        {/* anonymous, cookie-free visitor counts (Vercel dashboard → Analytics) */}
        <Analytics />
        <Tracker />
      </body>
    </html>
  );
}
