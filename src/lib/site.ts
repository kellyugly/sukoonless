/**
 * Site settings an owner can change without touching any other code.
 *
 * WHISPERS — new whispers go to a Google Form only you can read (no database).
 *   1. Make a Google Form with ONE "Paragraph" question, e.g. "Your whisper".
 *      (Settings → Responses → make sure "Collect email addresses" is OFF.)
 *      Optional: a second "Short answer" question called "Mood".
 *   2. Click ⋮ (top right) → "Get pre-filled link". Type "hello" in the whisper
 *      box (and "mood" in the mood box if you made one), click "Get link", then "Copy link".
 *   3. Paste that whole link between the quotes below and save. That's it —
 *      the "Send whisper" button goes live on the next deploy.
 *   4. New whispers appear in the form's "Responses" tab. To approve one, add it
 *      to data/whispers.json.
 */
export const WHISPER_PREFILLED_LINK =
  "https://docs.google.com/forms/d/e/1FAIpQLSfvEPmDjiGvvCSimjuCg8nUtI-JL4w8o4GHq-pKnr90LUjhzw/viewform?usp=pp_url&entry.1665215347=hello";

/** Turns the pre-filled link into the address and field names the form needs. */
function parseFormLink(link: string) {
  try {
    if (!link) return null;
    const u = new URL(link);
    if (!/docs\.google\.com$/.test(u.hostname) || !u.pathname.includes("/forms/")) return null;
    const action = `${u.origin}${u.pathname.replace(/\/viewform$/, "/formResponse")}`;
    const entries = [...u.searchParams.entries()].filter(([k]) => k.startsWith("entry."));
    if (!entries.length) return null;
    const textEntry = entries.find(([, v]) => v.toLowerCase() !== "mood") ?? entries[0];
    const moodEntry = entries.find(([k, v]) => k !== textEntry[0] && v.toLowerCase() === "mood");
    return { action, field: textEntry[0], moodField: moodEntry?.[0] ?? "" };
  } catch {
    return null;
  }
}

const parsed = parseFormLink(WHISPER_PREFILLED_LINK);

/**
 * WHISPERS WALL — approved visitor whispers come from a Google Sheet.
 *   In the sheet: File → Share → Publish to web → choose the sheet → "Comma-separated values (.csv)" → Publish.
 *   Paste that link below. Columns: whisper, mood. Only rows you add there appear on the wall.
 *   Until a real link is pasted, the wall shows the starter whispers only.
 */
export const WHISPERS_CSV_URL = "PASTE_CSV_URL";

/** Link to the project on GitHub. Placeholder: put the real repository URL here. */
export const GITHUB_URL = "PASTE_REPO_URL"; // GitHub links stay hidden until this is a real https:// address

export const SITE = {
  whisperForm: parsed ?? { action: "", field: "", moodField: "" },
};

export const whispersOpen = () => Boolean(SITE.whisperForm.action && SITE.whisperForm.field);
