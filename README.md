# Sukoonless

> No noise. Just the blues, the stories, and a place to sit with it.

*Sukoon* is the Hindi-Urdu word for peace — the calm after a storm. **Sukoonless** is how people
arrive here after a heartbreak: restless, sleepless, a little lost. This is a quiet, late-night
corner of the internet to sit with that until some of the sukoon comes back. No logins, no
tracking walls, no hosted media.

## Pages

| Route | What |
| --- | --- |
| `/` | The struck-through *Sukoon* wordmark, rotating dialogue, random-track and night-jazz buttons, mood filter, a "Why Sukoonless?" note, curated preview and the endless late-night feed |
| `/music` | Hindi, English and night-jazz shelves plus the full list; one player that keeps playing across pages |
| `/dialogues` | Dialogues vault, filter by language / source / mood, copy, share, watch scene |
| `/watch` | Films & series with spoiler-free notes, trailer pictures and where to stream |
| `/reads` | *Even They Break* and *Voices & Interviews*, each with its own article page |
| `/lighter` | Kind, text-only jokes (`memes.json`) |
| `/whispers` | Anonymous one-line whispers, read and approved by a person before they appear |
| `/no-contact` | Days since you last texted them — kept only in your browser, with gentle milestone notes |
| `/contribute` | How to add content |

Visitor settings live only in the browser: mood filter, **All · Hindi · English** content filter
(`?lang=hi` / `?lang=en` in links), and **3 AM mode** (darker and warmer; turns itself on between
midnight and 5 AM unless switched off). Everything is written in English script.

## Put it online (GitHub + Vercel, both free)

1. On github.com, click **New repository**, name it `sukoonless`, leave it empty, create it.
2. Upload this `app` folder's contents (drag-and-drop on the repository page works; skip
   `node_modules`, `.next`, `out` and `.node`).
3. On vercel.com: **Add New… → Project → Import** the `sukoonless` repository. Framework: Next.js.
   Leave every setting as it is and press **Deploy**.
4. From then on, every change saved to GitHub (including edits in GitHub's web editor) updates the
   live site in about a minute.

## Whispers: how new lines arrive and get approved
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/CONTRIBUTING.md
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/LICENSE
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/next-env.d.ts
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/next.config.mjs
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/package-lock.json
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/package.json
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/postcss.config.mjs
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/public
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/README.md
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/src
/Users/sangeeta/Documents/Craft Anything/build-a-scalable-open-source-web/app/tsconfig.json
No database is needed. Visitors' whispers go to a Google Form that only you can read:

1. Create a Google Form with one **Paragraph** question ("Your whisper"). In *Settings → Responses*
   turn **off** "Collect email addresses". Optional: add a short-answer question "Mood".
2. *⋮ → Get pre-filled link*, type anything, *Get link*, copy it. It looks like
   `https://docs.google.com/forms/d/e/XXXX/viewform?usp=pp_url&entry.123456=hello`.
3. In `src/lib/site.ts`, set `action` to that address with `viewform` changed to `formResponse`
   (everything after `?` removed), `field` to `entry.123456`, and `moodField` to the mood question's
   `entry.…` if you added one. Save — the send button goes live.
4. Read new whispers in the form's **Responses** tab. To approve one, add it to
   `data/whispers.json` (copy an existing entry, change `id`, `text`, `moods`, `date`, and remove
   `"seed": true`). Before anything is sent, the site blocks links, handles, numbers and emails,
   blocks slurs, and shows helplines to anyone who writes something that sounds like crisis.

## Stack

- Next.js (App Router) + React + TypeScript, Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`)
- Inter (UI) + Lora (dialogues & headlines) via `next/font`
- Static export (`out/`), hosted free on Vercel (or Cloudflare Pages, Netlify, GitHub Pages).
  To use ISR instead, remove `output: "export"` in `next.config.mjs` and add `export const revalidate = 3600` to pages.

## Content

All content is in `/data` as JSON, typed by `src/lib/types.ts` and validated at build time by
`src/lib/data.ts` (unknown moods, bad YouTube IDs, duplicate IDs or over-long whispers fail the
build with a clear message). Each file maps 1:1 to a future Supabase/PostgreSQL table; only
`src/lib/data.ts` needs to change for that migration.

Media is never hosted: songs and scenes play through official YouTube uploads, loaded only when
the visitor taps play. Every song in `hindi-songs.json` was checked to play inside other websites.
The cats are original drawings made in code for Sukoonless (`src/components/Cat.tsx`).

## Develop

```bash
npm install
npm run dev     # local preview
npm run build   # static site in ./out
```

See [CONTRIBUTING.md](./CONTRIBUTING.md). Licensed MIT (code). Quotes, songs and clips belong to
their creators and are referenced for commentary.
