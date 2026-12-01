/**
 * "Don't send it" drafts. They live only in this browser's localStorage:
 * never sent to a server, never logged, never part of analytics.
 */
import { loadLocal, saveLocal } from "./store";

export interface Draft {
  id: string;
  text: string;
  /** When it was written (ISO). */
  at: string;
  /** Chosen "Keep it" after the 24-hour wait. */
  kept?: boolean;
}

interface Store {
  drafts: Draft[];
  /** Every message written here, including ones already let go. */
  written: number;
}

const KEY = "sukoonless.unsent";
export const UNSENT_EVENT = "sukoonless:unsent";
export const LOCK_MS = 24 * 60 * 60 * 1000;

export function loadUnsent(): Store {
  const s = loadLocal<Store>(KEY, { drafts: [], written: 0 });
  return { drafts: Array.isArray(s.drafts) ? s.drafts : [], written: Number(s.written) || 0 };
}

function store(s: Store) {
  saveLocal(KEY, s);
  try {
    window.dispatchEvent(new Event(UNSENT_EVENT));
  } catch {
    /* ignore */
  }
}

export function addDraft(text: string) {
  const s = loadUnsent();
  const d: Draft = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, text, at: new Date().toISOString() };
  store({ drafts: [d, ...s.drafts], written: s.written + 1 });
}

export function removeDraft(id: string) {
  const s = loadUnsent();
  store({ ...s, drafts: s.drafts.filter((d) => d.id !== id) });
}

export function keepDraft(id: string) {
  const s = loadUnsent();
  store({ ...s, drafts: s.drafts.map((d) => (d.id === id ? { ...d, kept: true } : d)) });
}

export function removeAllDrafts() {
  const s = loadUnsent();
  store({ ...s, drafts: [] });
}

/** "14h 20m" until a draft opens. */
export function opensIn(at: string, now: number) {
  const left = Math.max(0, new Date(at).getTime() + LOCK_MS - now);
  const h = Math.floor(left / 3600000);
  const m = Math.ceil((left % 3600000) / 60000);
  return m === 60 ? `${h + 1}h 0m` : `${h}h ${m}m`;
}
