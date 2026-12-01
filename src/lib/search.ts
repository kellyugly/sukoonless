/**
 * Loose, forgiving text search for the music page.
 * Case- and accent-insensitive, ignores punctuation and extra spaces, and folds
 * common Hindi/Urdu transliteration variants together (aa/a, ee/i, oo/u, w/v,
 * ph/f, q/k, z/j, doubled letters), so "tadap", "Tadap Tadap Ke" and
 * "tadaap" all meet in the middle.
 */
export function foldText(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/w/g, "v")
    .replace(/ph/g, "f")
    .replace(/q/g, "k")
    .replace(/z/g, "j")
    .replace(/([a-z])h(?=[^aeiou ]|$| )/g, "$1") // silent trailing h: "Kahin"→"Kahin", "Roshnih"→"Roshni"
    .replace(/([a-z])\1+/g, "$1") // aa→a, tth→th, ll→l
    .replace(/\s+/g, " ")
    .trim();
}

/** True when every word of the query appears in the text (or the query matches with spaces ignored). */
export function looseMatch(foldedText: string, foldedQuery: string): boolean {
  if (!foldedQuery) return true;
  if (foldedQuery.split(" ").every((w) => foldedText.includes(w))) return true;
  const joined = foldedQuery.replace(/ /g, "");
  return joined.length >= 4 && foldedText.replace(/ /g, "").includes(joined);
}
