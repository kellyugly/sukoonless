import type { Metadata } from "next";

/** Where the site lives — used to build absolute links for share previews. */
export const SITE_URL = "https://sukoonless.vercel.app";
export const SHARE_IMAGE = "/og.png"; // 1200×630, the lo-fi cat scene with the Sukoonless name

/**
 * Title, description and the link-preview card (WhatsApp, iMessage, X,
 * LinkedIn, Slack…) for one page. Pass `image` to use a different picture.
 */
export function pageMeta(title: string, description: string, opts: { path?: string; image?: string; type?: "website" | "article" } = {}): Metadata {
  const image = opts.image ?? SHARE_IMAGE;
  const fullTitle = `${title} · Sukoonless`;
  return {
    title,
    description,
    alternates: opts.path ? { canonical: opts.path } : undefined,
    openGraph: {
      title: fullTitle,
      description,
      url: opts.path,
      siteName: "Sukoonless",
      type: opts.type ?? "website",
      images: [{ url: image, width: 1200, height: 630, alt: "Sukoonless — a cat by a rainy window, a record playing" }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}
