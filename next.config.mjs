/**
 * Sukoonless is exported as a fully static site (HTML + JS + CSS) so it can be
 * served from any CDN (Vercel, Cloudflare Pages, GitHub Pages, Netlify) for free
 * and scale to any amount of traffic.
 *
 * Want ISR instead (e.g. after moving content to Supabase)? Remove `output`,
 * deploy to Vercel, and add `export const revalidate = 3600` to the pages.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  async headers() {
    return [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] }];
  },
};

export default nextConfig;
