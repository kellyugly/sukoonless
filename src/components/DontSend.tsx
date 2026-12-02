"use client";

/**
 * "Don't send it": write the message here instead of to them.
 * Drafts stay in this browser only (see lib/unsent.ts). Nothing is ever sent anywhere.
 */
import { useEffect, useState } from "react";
import { LOCK_MS, UNSENT_EVENT, addDraft, keepDraft, loadUnsent, opensIn, removeAllDrafts, removeDraft, type Draft } from "@/lib/unsent";

function useUnsent() {
  const [state, setState] = useState<{ drafts: Draft[]; written: number }>({ drafts: [], written: 0 });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => setState(loadUnsent());
    read();
    setReady(true);
    window.addEventListener(UNSENT_EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(UNSENT_EVENT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return { ...state, ready };
}

/** Under the no-contact counter: "3 messages written. 0 sent." */
export function UnsentTally() {
  const { written, ready } = useUnsent();
  if (!ready || written === 0) return null;
  return (
    <p className="mt-3 text-sm text-muted">
      <a href="#dont-send" className="underline decoration-line underline-offset-4 hover:text-paper">
        {written} {written === 1 ? "message" : "messages"} written. 0 sent.
      </a>
    </p>
  );
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

export function DontSend() {
  const { drafts, ready } = useUnsent();
  const [text, setText] = useState("");
  const [savedNote, setSavedNote] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    addDraft(t);
    setText("");
    setSavedNote(true);
    setNow(Date.now());
  };

  return (
    <section id="dont-send" className="mt-20 scroll-mt-28" aria-labelledby="dont-send-title">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_0.8fr]">
        <form onSubmit={save} className="card p-6 sm:p-8">
          <p className="eyebrow">Don&apos;t send it</p>
          <h2 id="dont-send-title" className="mt-3 font-serif text-3xl text-paper">
            For the message you almost sent.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">The cat will keep it folded for a day. Then you decide.</p>
          <label htmlFor="unsent" className="sr-only">
            Your unsent message
          </label>
          <textarea
            id="unsent"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSavedNote(false);
            }}
            rows={6}
            placeholder="Write it here instead. It stays in this browser. Never sent, never seen."
            className="mt-5 w-full resize-y rounded-xl border border-line bg-night px-4 py-3 font-serif text-lg leading-relaxed text-paper placeholder:text-faint focus:border-dusk focus:outline-none"
          />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={!text.trim()} className="btn-jazz !pl-6 disabled:opacity-50">
              Keep it here
            </button>
            <p className="text-sm text-muted" aria-live="polite">
              {savedNote ? "Kept here. Read it again tomorrow, then decide." : ""}
            </p>
          </div>
        </form>

        <div>
          <p className="eyebrow mb-4">Your unsent messages</p>
          {!ready ? null : drafts.length === 0 ? (
            <p className="text-sm leading-relaxed text-faint">Nothing here yet. Whatever you write stays folded on this device.</p>
          ) : (
            <>
              <ul className="space-y-4">
                {drafts.map((d) => {
                  const open = now - new Date(d.at).getTime() >= LOCK_MS;
                  return (
                    <li key={d.id} className="card p-5">
                      <p className="text-xs text-faint">Written {when(d.at)}</p>
                      {open ? (
                        <>
                          <p className="mt-3 font-serif text-lg leading-relaxed whitespace-pre-wrap text-paper">{d.text}</p>
                          <div className="mt-4 flex flex-wrap items-center gap-3">
                            <button type="button" onClick={() => removeDraft(d.id)} className="btn-ghost !py-1.5 text-sm">
                              Let it go
                            </button>
                            {d.kept ? (
                              <span className="text-xs text-faint">Kept</span>
                            ) : (
                              <button type="button" onClick={() => keepDraft(d.id)} className="btn-ghost !py-1.5 text-sm">
                                Keep it
                              </button>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <p className="font-serif text-lg text-muted italic">Folded away for now.</p>
                          <span className="shrink-0 rounded-full border border-line px-3 py-1 text-xs text-muted tabular-nums">Opens in {opensIn(d.at, now)}</span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6" aria-live="polite">
                {confirmAll ? (
                  <div className="card flex flex-wrap items-center gap-3 p-4 text-sm text-muted">
                    <span>
                      {drafts.length === 1
                        ? "Let it go? It'll be gone from this browser."
                        : `Let all ${drafts.length} go? They'll be gone from this browser.`}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        removeAllDrafts();
                        setConfirmAll(false);
                      }}
                      className="btn-ghost !py-1.5 text-sm"
                    >
                      {drafts.length === 1 ? "Yes, let it go" : "Yes, let them go"}
                    </button>
                    <button type="button" onClick={() => setConfirmAll(false)} className="cursor-pointer text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
                      Not yet
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmAll(true)} className="cursor-pointer text-sm text-muted underline decoration-line underline-offset-4 hover:text-paper">
                    Let them all go
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
