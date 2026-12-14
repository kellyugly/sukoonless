/* Sukoonless offline helper: keeps pages, scripts and the text data (songs, lines, reads are
   built into the pages) on this device so they open without internet. Music, videos and
   thumbnails come from YouTube and are never cached here. */
const VERSION = "sukoonless-v3";
const PAGES = ["/", "/music/", "/coke-studio/", "/dialogues/", "/watch/", "/reads/", "/lighter/", "/whispers/", "/no-contact/", "/tonight/", "/manifest.webmanifest", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(VERSION);
      await Promise.all(PAGES.map((u) => c.add(u).catch(() => {})));
      // Also keep the scripts, styles and fonts those pages need.
      const assets = new Set();
      for (const u of PAGES.filter((x) => x.endsWith("/"))) {
        const res = await c.match(u);
        if (!res) continue;
        const html = await res.text();
        for (const m of html.matchAll(/\/_next\/static\/[^"'\s)]+/g)) assets.add(m[0]);
      }
      await Promise.all([...assets].map((u) => c.add(u).catch(() => {})));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

const put = (req, res) => {
  if (res && res.ok && res.type === "basic") caches.open(VERSION).then((c) => c.put(req, res));
};

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // YouTube, analytics, fonts CDN: leave alone
  if (url.pathname.startsWith("/_vercel/")) return;

  // Fingerprinted build files never change: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => (put(req, res.clone()), res))),
    );
    return;
  }

  // Pages and page data: fresh when online, the kept copy when not.
  // Always ask the network for a fresh copy (never the browser's old one); if it takes over 4 seconds, show the kept copy.
  const fresh = fetch(req, { cache: "no-cache" }).then((res) => (put(req, res.clone()), res));
  const slow = new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000));
  e.respondWith(
    Promise.race([fresh, slow])
      .catch(() =>
        caches.match(req, { ignoreSearch: url.search.includes("_rsc") }).then(
          (hit) => hit || (req.mode === "navigate" ? caches.match("/") : Response.error()),
        ),
      ),
  );
});
