/**
 * Site settings an owner can change without touching any other code.
 *
 * WHISPERS — how new whispers reach you (no database needed):
 *   1. Make a Google Form with ONE "Paragraph" question (e.g. "Your whisper").
 *      In Settings → Responses, turn OFF "Collect email addresses".
 *   2. Click ⋮ → "Get pre-filled link", type anything, click "Get link", copy it.
 *      It looks like:  https://docs.google.com/forms/d/e/XXXX/viewform?usp=pp_url&entry.123456=hello
 *   3. Paste below:   action = the same address with "viewform" changed to "formResponse"
 *                     field  = the "entry.123456" part
 *   4. Read new whispers in the form's Responses tab. To approve one, add it to
 *      data/whispers.json (GitHub's web editor is fine) — the site updates itself.
 * Until this is filled in, the "send" button explains that whispers open soon.
 */
export const SITE = {
  whisperForm: {
    action: "", // e.g. "https://docs.google.com/forms/d/e/XXXX/formResponse"
    field: "", // e.g. "entry.123456"
    moodField: "", // optional second short-answer question for the mood, e.g. "entry.654321"
  },
};

export const whispersOpen = () => Boolean(SITE.whisperForm.action && SITE.whisperForm.field);
