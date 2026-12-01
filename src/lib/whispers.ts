/**
 * Visitor whispers, approved by hand in a published Google Sheet (CSV).
 * Columns: whisper, mood. Rows are cleaned before they reach the page.
 */
import type { MoodId, Whisper } from "./types";
import { MOODS } from "./moods";
import { WHISPERS_CSV_URL } from "./site";

const MAX_LEN = 200;

/** True once a real published-CSV link has been pasted into WHISPERS_CSV_URL. */
export const whispersCsvSet = () => /^https:\/\/docs\.google\.com\/spreadsheets\//.test(WHISPERS_CSV_URL);

/** Minimal RFC 4180 CSV parser: quoted fields, doubled quotes, commas and newlines inside quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const fold = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");

/** "3 AM Blues", "3am-blues", "betrayal & anger", "Grief" … → a site mood id, or null. */
const MOOD_LOOKUP = new Map<string, MoodId>(MOODS.flatMap((m) => [[fold(m.id), m.id] as const, [fold(m.label), m.id] as const]));
export function toMoodId(text: string): MoodId | null {
  return MOOD_LOOKUP.get(fold(text)) ?? null;
}

/** Plain text only: no tags, no control characters, single spaces, at most 200 characters. */
export function cleanWhisper(text: string): string {
  const plain = text
    .replace(/<[^>]*>/g, " ")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > MAX_LEN ? plain.slice(0, MAX_LEN - 1).trimEnd() + "…" : plain;
}

function idFor(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return "v-" + (h >>> 0).toString(36);
}

/** CSV text → visitor whispers, newest first (the sheet adds new rows at the bottom). */
export function whispersFromCsv(csv: string): Whisper[] {
  const rows = parseCsv(csv.replace(/^﻿/, ""));
  if (!rows.length) return [];
  const head = rows[0].map((h) => h.trim().toLowerCase());
  let wi = head.indexOf("whisper");
  let mi = head.indexOf("mood");
  let body = rows.slice(1);
  if (wi < 0) {
    // No header row: assume whisper, mood.
    wi = 0;
    mi = 1;
    body = rows;
  }
  const seen = new Set<string>();
  const out: Whisper[] = [];
  for (const r of body) {
    const text = cleanWhisper(r[wi] ?? "");
    if (!text || seen.has(text)) continue;
    seen.add(text);
    const mood = mi >= 0 ? toMoodId(r[mi] ?? "") : null;
    out.push({ id: idFor(text), text, moods: mood ? [mood] : [], date: "", visitor: true });
  }
  return out.reverse();
}

/** Server-side (build time on this static site): fetch and clean. Any failure → no visitor whispers. */
export async function getVisitorWhispers(): Promise<Whisper[]> {
  if (!whispersCsvSet()) return [];
  try {
    const res = await fetch(WHISPERS_CSV_URL, { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    return whispersFromCsv(await res.text());
  } catch {
    return [];
  }
}
