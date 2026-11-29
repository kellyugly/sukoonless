import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import { MoodProvider } from "@/components/MoodProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PlayerProvider } from "@/components/Player";
import { PrefsProvider } from "@/components/Prefs";
import { RoamingCat } from "@/components/RoamingCat";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Sukoonless — No noise. Just the blues.",
    template: "%s · Sukoonless",
  },
  description:
    "No noise. Just the blues, the stories, and a place to sit with it. For heartbreak, loneliness, grief, burnout and homesick nights — Hindi and English songs, film lines, a watchlist, books and gentle reads. No login needed.",
  openGraph: {
    title: "Sukoonless",
    description: "No noise. Just the blues, the stories, and a place to sit with it.",
    type: "website",
  },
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
            <PlayerProvider>
              <SiteHeader />
              <main id="main" className="flex-1">
                {children}
              </main>
              <SiteFooter />
              <RoamingCat />
            </PlayerProvider>
          </MoodProvider>
        </PrefsProvider>
      </body>
    </html>
  );
}
