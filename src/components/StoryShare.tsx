"use client";

/**
 * "Share as a story": draws a 1080×1920 picture in the browser (canvas only, nothing uploaded)
 * with the house cat, the line or the song, and the site address. Phones get the share sheet,
 * everything else gets a PNG download.
 */
import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import type { Dialogue, Song } from "@/lib/types";
import { LofiCatSitting } from "./LofiCat";

const W = 1080;
const H = 1920;
const C = { night: "#111215", deep: "#0a0b0d", paper: "#EAE6DF", muted: "#9A968F", faint: "#6d6a65", amber: "#D49A6A", dusk: "#6C849A" };
const PAD = 110;

type Story = { kind: "line"; d: Dialogue } | { kind: "song"; s: Song };

/* ---------------------------------------------------------------- fonts */

function fontFamilies() {
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-lora").trim() || "Georgia, serif";
  const sans = css.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
  return { serif, sans };
}

async function fontsReady(serif: string, sans: string) {
  try {
    await Promise.all([
      document.fonts.load(`400 60px ${serif}`),
      document.fonts.load(`italic 400 40px ${serif}`),
      document.fonts.load(`400 32px ${sans}`),
      document.fonts.load(`500 28px ${sans}`),
    ]);
    await document.fonts.ready;
  } catch {
    /* draw with whatever is there */
  }
}

/* ------------------------------------------------------------- the cat */

async function catImage(): Promise<HTMLImageElement | null> {
  try {
    const host = document.createElement("div");
    const root = createRoot(host);
    flushSync(() => root.render(<LofiCatSitting coat="snow" glow={false} />));
    const svg = host.querySelector("svg");
    if (!svg) return null;
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", "440");
    svg.setAttribute("height", "500");
    const markup = new XMLSerializer().serializeToString(svg);
    root.unmount();
    const img = new Image();
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    await img.decode();
    return img;
  } catch {
    return null;
  }
}

/* ---------------------------------------------------------- text layout */

/** Break text into lines that fit `max` px. Words are never split. */
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const tryLine = line ? `${line} ${w}` : w;
    if (ctx.measureText(tryLine).width <= max || !line) line = tryLine;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Largest size (from `max` down to `min`) whose wrapped lines fit the box; never below `min`. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, maxPx: number, minPx: number, width: number, height: number, lh: number) {
  for (let px = maxPx; px >= minPx; px -= 2) {
    ctx.font = font(px);
    const lines = wrap(ctx, text, width);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (lines.length * px * lh <= height && widest <= width) return { px, lines };
  }
  ctx.font = font(minPx);
  return { px: minPx, lines: wrap(ctx, text, width) };
}

function drawLines(paint: boolean, ctx: CanvasRenderingContext2D, lines: string[], y: number, px: number, lh: number) {
  if (paint) lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * px * lh));
  return y + lines.length * px * lh;
}

/** Letter spacing where the browser supports it (ignored elsewhere). */
function spacing(ctx: CanvasRenderingContext2D, v: string) {
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = v;
}

/* ----------------------------------------------------------------- draw */

async function drawStory(story: Story): Promise<Blob | null> {
  const { serif, sans } = fontFamilies();
  await fontsReady(serif, sans);
  const cat = await catImage();

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // the room: dark wall, a warm lamp glow behind the cat
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, C.night);
  bg.addColorStop(1, C.deep);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 560, 40, W / 2, 560, 560);
  glow.addColorStop(0, "rgba(212,154,106,0.20)");
  glow.addColorStop(1, "rgba(212,154,106,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  // small eyebrow
  ctx.fillStyle = C.muted;
  ctx.font = `500 26px ${sans}`;
  spacing(ctx, "8px");
  ctx.fillText(story.kind === "line" ? "A LINE FOR TONIGHT" : "A SONG FOR TONIGHT", W / 2, 150);
  spacing(ctx, "0px");

  // the house cat
  if (cat) ctx.drawImage(cat, W / 2 - 200, 230, 400, 455);

  const width = W - PAD * 2;
  // Lay the words out once to measure them, then paint them centred between the cat and the address.
  const block = (top: number, paint: boolean) => {
  let y = top;

  if (story.kind === "line") {
    const { d } = story;
    ctx.fillStyle = C.amber;
    ctx.font = `400 120px ${serif}`;
    if (paint) ctx.fillText("“", W / 2, y - 40);
    y += 70;
    const q = fit(ctx, d.quote, (px) => `400 ${px}px ${serif}`, 76, 44, width, 560, 1.28);
    ctx.fillStyle = C.paper;
    ctx.font = `400 ${q.px}px ${serif}`;
    y = drawLines(paint, ctx, q.lines, y, q.px, 1.28);
    if (d.translation) {
      y += 36;
      const t = fit(ctx, d.translation, (px) => `italic 400 ${px}px ${serif}`, 42, 30, width, 220, 1.35);
      ctx.fillStyle = C.muted;
      ctx.font = `italic 400 ${t.px}px ${serif}`;
      y = drawLines(paint, ctx, t.lines, y, t.px, 1.35);
    }
    y += 48;
    const who = fit(ctx, `${d.character} · ${d.title} (${d.year})`, (px) => `400 ${px}px ${sans}`, 34, 26, width, 120, 1.4);
    ctx.fillStyle = C.paper;
    ctx.font = `400 ${who.px}px ${sans}`;
    y = drawLines(paint, ctx, who.lines, y, who.px, 1.4);
  } else {
    const { s } = story;
    const t = fit(ctx, s.title, (px) => `400 ${px}px ${serif}`, 88, 52, width, 300, 1.18);
    ctx.fillStyle = C.paper;
    ctx.font = `400 ${t.px}px ${serif}`;
    y = drawLines(paint, ctx, t.lines, y, t.px, 1.18);
    y += 22;
    const a = fit(ctx, `${s.artist} · ${s.album}`, (px) => `400 ${px}px ${sans}`, 36, 26, width, 140, 1.4);
    ctx.fillStyle = C.muted;
    ctx.font = `400 ${a.px}px ${sans}`;
    y = drawLines(paint, ctx, a.lines, y, a.px, 1.4);
    y += 70;
    ctx.fillStyle = C.amber;
    ctx.font = `500 24px ${sans}`;
    spacing(ctx, "6px");
    if (paint) ctx.fillText("WHY IT HITS", W / 2, y);
    spacing(ctx, "0px");
    y += 60;
    const why = fit(ctx, s.whyItHits, (px) => `italic 400 ${px}px ${serif}`, 50, 34, width, 520, 1.4);
    ctx.fillStyle = C.paper;
    ctx.font = `italic 400 ${why.px}px ${serif}`;
    y = drawLines(paint, ctx, why.lines, y, why.px, 1.4);
  }
  return y;
  };
  const height = block(0, false);
  block(760 + Math.max(0, (1700 - 760 - height) / 2), true);

  // the address, quietly at the foot
  ctx.strokeStyle = "rgba(154,150,143,0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 60, 1752);
  ctx.lineTo(W / 2 + 60, 1752);
  ctx.stroke();
  ctx.fillStyle = C.amber;
  ctx.font = `400 34px ${sans}`;
  ctx.fillText("sukoonless.vercel.app", W / 2, 1784);

  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}

/* ---------------------------------------------------------------- share */

const fileName = (story: Story) =>
  `sukoonless-${(story.kind === "line" ? story.d.id : story.s.id).replace(/[^a-z0-9-]/gi, "").slice(0, 40)}.png`;

async function shareOrSave(story: Story): Promise<"shared" | "saved" | "none"> {
  const blob = await drawStory(story);
  if (!blob) return "none";
  const file = new File([blob], fileName(story), { type: "image/png" });
  const phone = window.matchMedia?.("(pointer: coarse)").matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return "shared";
    } catch (e) {
      if ((e as DOMException)?.name === "AbortError") return "none";
      /* fall through to a download */
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "saved";
}

/** The "Share as a story" button for song and dialogue cards. */
export function StoryButton({ song, dialogue, className = "" }: { song?: Song; dialogue?: Dialogue; className?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  const story: Story | null = dialogue ? { kind: "line", d: dialogue } : song ? { kind: "song", s: song } : null;
  if (!story) return null;
  return (
    <button
      data-tv-hide
      type="button"
      disabled={state === "busy"}
      onClick={async () => {
        setState("busy");
        const r = await shareOrSave(story);
        setState(r === "saved" ? "saved" : "idle");
        if (r === "saved") window.setTimeout(() => setState("idle"), 2500);
      }}
      aria-live="polite"
      className={`pill-cat cursor-pointer rounded-full border border-line px-3.5 py-1.5 text-xs text-muted transition-colors hover:border-amber/50 hover:text-paper disabled:opacity-60 ${className}`}
    >
      {state === "busy" ? "Painting it…" : state === "saved" ? "Saved to your downloads" : (song ? "Share as a picture" : "Share as a story")}
    </button>
  );
}
