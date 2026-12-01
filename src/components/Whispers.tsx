"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { FilterBar, MoreDivider, ZeroNote, useFallback, useFilterActive } from "./FilterBar";
import type { MoodId, Whisper } from "@/lib/types";
import { MOODS, moodLabel } from "@/lib/moods";
import { SITE, WHISPERS_CSV_URL, whispersOpen } from "@/lib/site";
import { whispersCsvSet, whispersFromCsv } from "@/lib/whispers";
import { byMood, useMood } from "./MoodProvider";
import { MoodPills } from "./MoodPills";
import { LoadMore, useInfinite } from "./Infinite";
import { Empty } from "./Home";

const MAX = 180;
const FELT_KEY = "sukoonless:felt";

/* ---------------------------------------------------------------- checks */

const CONTACT = /(https?:\/\/|www\.|\b[\w-]+\.(com|in|net|org|io|ly|me|co|app|gg|xyz|link|page|site|info)\b|@[a-z0-9_.]{2,}|[\w.+-]+@[\w-]+\.\w+|(\+?\d[\d\s-]{7,}\d)|insta(gram)?\b|snap(chat)?\b|whats ?app\b)/i;
// Deliberately short: catches the obvious; the human approval step catches the rest.
const HARSH = /\b(f+u+c+k+\w*|sh[i1]t\w*|b[i1]tch\w*|bastard\w*|slut\w*|whore\w*|c+u+n+t+\w*|chutiy\w*|madarch\w*|bhench\w*|behench\w*|randi\w*|harami\w*|kutt[ia]y?)\b/i;
const CRISIS = /(kill myself|killing myself|suicid|end it all|end my life|want to die|wanna die|don'?t want to live|no reason to live|hurt myself|self[- ]?harm|cut myself|mar jaun|mar jaana|marna chahta|marna chahti|jeena nahi chahta|jeena nahi chahti)/i;

export function checkWhisper(text: string): { ok: boolean; msg?: string; crisis: boolean } {
  const t = text.trim();
  const crisis = CRISIS.test(t);
  if (t.length < 8) return { ok: false, msg: "A few more words — one full line is perfect.", crisis };
  if (t.length > MAX) return { ok: false, msg: `Keep it to one line (${MAX} characters).`, crisis };
  if (CONTACT.test(t)) return { ok: false, msg: "Leave out names, numbers and links so nobody can be found.", crisis };
  if (HARSH.test(t)) return { ok: false, msg: "Could you say it without the harsh words? Anger is welcome here; slurs aren't.", crisis };
  return { ok: true, crisis };
}

/* ------------------------------------------------------------------ wall */

export function WhispersWall({ whispers, visitor = [] }: { whispers: Whisper[]; visitor?: Whisper[] }) {
  const { mood } = useMood();
  // The sheet is read when the site is built; the browser re-reads it so newly approved whispers show
  // without a redeploy. Any failure keeps what we already have (starters at minimum), silently.
  const [fresh, setFresh] = useState<Whisper[]>(visitor);
  useEffect(() => {
    if (!whispersCsvSet()) return;
    let alive = true;
    fetch(WHISPERS_CSV_URL)
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((csv) => {
        const v = whispersFromCsv(csv);
        if (alive && v.length) setFresh(v);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  // Visitors first (newest first), then the starter whispers.
  const all = useMemo(() => [...fresh, ...whispers], [fresh, whispers]);
  const matched = useMemo(() => byMood(all, mood), [all, mood]);
  const fb = useFallback(matched, all, useFilterActive(false));
  const list = fb.items;
  const inf = useInfinite(list, `${mood}`, 24);
  const [felt, setFelt] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      setFelt(new Set(JSON.parse(window.localStorage.getItem(FELT_KEY) || "[]")));
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = (id: string) => {
    const n = new Set(felt);
    if (n.has(id)) n.delete(id);
    else n.add(id);
    setFelt(n);
    try {
      window.localStorage.setItem(FELT_KEY, JSON.stringify([...n]));
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0">
        <FilterBar shown={matched.length} total={all.length} usesLang={false} className="mb-6" />
        <MoodPills />
        <div className="mt-8">
          {list.length ? (
            <>
              {fb.zero && <ZeroNote usesLang={false} />}
              <div className="columns-1 gap-5 sm:columns-2 [&>*]:mb-5 [&>*]:break-inside-avoid">
                {inf.shown.map((w, i) => (
                  <Fragment key={w.id}>
                  {i === fb.split && <MoreDivider />}
                  <figure
                    className="card card-peek p-6"
                    style={{ transform: `rotate(${(((i * 37) % 5) - 2) * 0.35}deg)` }}
                  >
                    <blockquote className="font-serif text-xl leading-snug text-paper italic">{w.text}</blockquote>
                    <figcaption className="mt-4 flex items-center justify-between gap-3 text-xs text-faint">
                      <span>
                        {[...w.moods.map(moodLabel), w.visitor ? "from a visitor" : w.seed ? "from us, to start the wall" : ""]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggle(w.id)}
                        aria-pressed={felt.has(w.id)}
                        className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 whitespace-nowrap transition-colors ${
                          felt.has(w.id) ? "border-amber/60 bg-amber-soft text-paper" : "border-line text-muted hover:text-paper"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill={felt.has(w.id) ? "#d49a6a" : "none"} stroke="currentColor" strokeWidth="2" aria-hidden>
                          <path d="M12 20s-7-4.4-9-9.2C1.7 7.6 3.8 4 7.2 4c2 0 3.5 1.1 4.8 2.7C13.3 5.1 14.8 4 16.8 4c3.4 0 5.5 3.6 4.2 6.8C19 15.6 12 20 12 20Z" />
                        </svg>
                        {felt.has(w.id) ? "You felt this" : "I feel this"}
                      </button>
                    </figcaption>
                  </figure>
                  </Fragment>
                ))}
              </div>
              <LoadMore more={inf.more} remaining={inf.remaining} onMore={inf.loadMore} sentinel={inf.ref} doneText="That's every whisper so far." />
            </>
          ) : (
            <Empty text="No whispers for this mood yet." />
          )}
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <WhisperForm />
      </aside>
    </div>
  );
}

/* ------------------------------------------------------------------ form */

function WhisperForm() {
  const [text, setText] = useState("");
  const [mood, setMood] = useState<MoodId | "">("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "closed">("idle");
  const [error, setError] = useState<string | null>(null);
  const check = checkWhisper(text);
  const open = whispersOpen();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = checkWhisper(text);
    if (!c.ok) {
      setError(c.msg ?? null);
      return;
    }
    setError(null);
    if (!open) {
      setState("closed");
      return;
    }
    setState("sending");
    try {
      const body = new URLSearchParams();
      body.set(SITE.whisperForm.field, text.trim());
      if (SITE.whisperForm.moodField && mood) body.set(SITE.whisperForm.moodField, moodLabel(mood));
      // Google Forms doesn't send CORS headers; "no-cors" posts fine, we just can't read the reply.
      await fetch(SITE.whisperForm.action, { method: "POST", mode: "no-cors", body });
      setState("sent");
      setText("");
      setMood("");
    } catch {
      setState("idle");
      setError("Couldn't send just now. Please try again in a bit.");
    }
  };

  return (
    <form onSubmit={submit} className="card p-6">
      <p className="eyebrow">Leave a whisper</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        One line about your heartbreak. No names, no account, nothing that could find you. Every whisper is read by a
        person before it appears.
      </p>
      <label htmlFor="whisper" className="sr-only">
        Your whisper
      </label>
      <textarea
        id="whisper"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setState((s) => (s === "sent" || s === "closed" ? "idle" : s));
        }}
        maxLength={MAX + 20}
        rows={4}
        placeholder="I still take two cups out in the morning…"
        className="mt-4 w-full resize-none rounded-xl border border-line bg-night px-4 py-3 font-serif text-lg text-paper italic placeholder:text-faint focus:border-dusk focus:outline-none"
      />
      <div className="mt-1 flex justify-between text-xs text-faint">
        <span>{error ?? (text && !check.ok ? check.msg : "")}</span>
        <span className={text.length > MAX ? "text-amber" : ""}>
          {text.length}/{MAX}
        </span>
      </div>

      <label className="mt-4 block text-xs text-muted">
        Mood (optional)
        <select
          value={mood}
          onChange={(e) => setMood(e.target.value as MoodId | "")}
          className="mt-1 block w-full rounded-lg border border-line bg-night px-3 py-2 text-sm text-paper focus:border-dusk focus:outline-none"
        >
          <option value="">—</option>
          {MOODS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </label>

      {check.crisis && (
        <div role="note" className="mt-5 rounded-xl border border-amber/40 bg-amber-soft p-4 text-sm leading-relaxed text-paper">
          It sounds like tonight might be really heavy. You don&apos;t have to carry it alone — please talk to someone now.
          <ul className="mt-2 space-y-1 text-muted">
            <li>
              India: Tele-MANAS <span className="text-paper">14416</span>
            </li>
            <li>
              US: <span className="text-paper">988</span>
            </li>
            <li>
              Elsewhere:{" "}
              <a href="https://findahelpline.com" target="_blank" rel="noreferrer" className="text-paper underline underline-offset-4">
                findahelpline.com
              </a>
            </li>
          </ul>
        </div>
      )}

      <button type="submit" disabled={state === "sending"} className="btn-jazz mt-5 w-full justify-center !pl-6 disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send whisper"}
      </button>

      <p className="mt-3 text-xs leading-relaxed text-faint" aria-live="polite">
        {state === "sent" && "Thank you. It will appear after a quick look."}
        {state === "closed" &&
          "Sending isn't switched on yet — whispers open very soon. Nothing was sent or saved; you could keep this line somewhere safe for now."}
        {state === "idle" && "Your hearts on the wall stay private to this browser."}
      </p>
    </form>
  );
}
