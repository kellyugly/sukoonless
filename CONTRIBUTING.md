# Contributing to Sukoonless

Thank you for adding something that helped you.

1. Fork the repo and edit the right file in `/data`:
   - `hindi-songs.json` — Hindi heartbreak / ghazal / indie tracks
   - `dialogues.json` — film & series lines (Hindi or English; Bollywood, Hollywood or OTT Series)
   - `movies.json` — watchlist films & series
   - `articles.json` — *Even They Break* (`even-they-break`) or *Voices & Interviews* (`voices-interviews`)
   - `memes.json` — kind, original, text-only jokes
2. Follow the shape in `src/lib/types.ts`.
3. Run `npm run build`. If an entry is wrong, the build names the file and the entry.
4. Open a pull request.

## House rules

- **Official media only.** Use YouTube IDs from label, studio or artist channels. Never commit audio/video files.
- **Moods** must be one of `3am-blues`, `quiet-ache`, `betrayal-anger`, `letting-go`, `nostalgia`.
- **Real people:** only what they have said publicly; paraphrase and cite in `sources`. No speculation, no blame.
- **Tone:** honest, warm, unhurried. No broken-heart clip art, no melodrama, no neon.
