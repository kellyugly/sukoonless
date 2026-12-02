"use client";

/**
 * Cute lo-fi cats in the late-night "cat jazz" illustration style:
 * chubby round bodies, fluffy outlines, big glossy eyes, soft ink line-art and
 * a warm rim light. All drawn in code; nothing copied.
 */
import { useId } from "react";
import { ChibiCat, ChibiFace } from "./ChibiCat";

export type LofiCoat = "snow" | "cream" | "grey" | "ginger" | "black";

interface Coat {
  fur: string;
  shade: string;
  deep: string;
  belly: string;
  line: string;
  inner: string;
  stripe?: string;
  /** Iris colour; dark round eyes when unset. */
  iris?: string;
  /** 1 = fluffy; smaller = sleeker, short-haired. */
  fluff?: number;
  /** Tall, upright ears. */
  tall?: boolean;
  nose?: string;
}

const COATS: Record<LofiCoat, Coat> = {
  // The house cat: short white coat, pale-blue eyes, big pink-lined ears, pink nose.
  snow: { fur: "#f8f7f4", shade: "#d8dbe3", deep: "#b4b8c4", belly: "#ffffff", line: "#3c363b", inner: "#f2aeb3", iris: "#8fbbe3", fluff: 0.35, tall: true, nose: "#f0949e" },
  cream: { fur: "#f1e4d1", shade: "#d9bf9f", deep: "#b8987a", belly: "#fbf3e7", line: "#3b2a22", inner: "#e9a8a0" },
  grey: { fur: "#d8d2ca", shade: "#b3aba1", deep: "#8e857b", belly: "#f1ece5", line: "#2e2a2a", inner: "#e6a6a2", stripe: "#9c9288" },
  ginger: { fur: "#efb987", shade: "#d38d5a", deep: "#a9663b", belly: "#fbe9d6", line: "#3b2418", inner: "#ec9f97", stripe: "#c9783f" },
  black: { fur: "#2a272c", shade: "#1b191d", deep: "#100f12", belly: "#3a363c", line: "#0b0a0c", inner: "#8a5f66" },
};

/** fluffy() with the depth scaled for the coat (short-haired cats are sleeker). */
function fur(c: Coat, cx: number, cy: number, rx: number, ry: number, tufts = 22, depth = 3.2, a0 = 0, a1 = Math.PI * 2) {
  return fluffy(cx, cy, rx, ry, tufts, depth * (c.fluff ?? 1), a0, a1);
}

/** A closed outline with little fur tufts: an ellipse whose edge bumps outward. */
export function fluffy(cx: number, cy: number, rx: number, ry: number, tufts = 22, depth = 3.2, a0 = 0, a1 = Math.PI * 2) {
  const pts: string[] = [];
  // soft, subtle fur: more, smaller tufts
  tufts = Math.round(tufts * 1.4);
  depth = depth * 0.5;
  const n = tufts * 2;
  for (let i = 0; i <= n; i++) {
    const t = a0 + ((a1 - a0) * i) / n;
    const r = i % 2 === 0 ? 1 : 1 + depth / Math.min(rx, ry);
    const x = cx + Math.cos(t) * rx * r;
    const y = cy + Math.sin(t) * ry * r;
    if (i === 0) pts.push(`M${x.toFixed(1)} ${y.toFixed(1)}`);
    else if (i % 2 === 1) pts.push(`Q${x.toFixed(1)} ${y.toFixed(1)}`);
    else pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(" ") + "Z";
}

function Defs({ id, c }: { id: string; c: Coat }) {
  return (
    <defs>
      <radialGradient id={`${id}-body`} cx="0.62" cy="0.3" r="0.85">
        <stop offset="0" stopColor={c.belly} />
        <stop offset="0.55" stopColor={c.fur} />
        <stop offset="1" stopColor={c.shade} />
      </radialGradient>
      <radialGradient id={`${id}-head`} cx="0.55" cy="0.35" r="0.8">
        <stop offset="0" stopColor={c.belly} />
        <stop offset="0.6" stopColor={c.fur} />
        <stop offset="1" stopColor={c.shade} />
      </radialGradient>
      <filter id={`${id}-glow`} x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="3.5" />
      </filter>
      <filter id={`${id}-soft`}>
        <feGaussianBlur stdDeviation="1.2" />
      </filter>
    </defs>
  );
}

function Eye({ x, y, rx = 7, ry = 8.5, iris, line = "#1c1412" }: { x: number; y: number; rx?: number; ry?: number; iris?: string; line?: string }) {
  if (iris) {
    return (
      <g className="cat-blink">
        <ellipse cx={x} cy={y} rx={rx * 1.05} ry={ry * 0.95} fill={iris} stroke={line} strokeWidth="1.1" />
        <ellipse cx={x} cy={y + ry * 0.25} rx={rx * 0.8} ry={ry * 0.5} fill="#dceefb" opacity="0.55" />
        <circle cx={x} cy={y} r={rx * 0.58} fill="#121418" />
        <circle cx={x + rx * 0.36} cy={y - ry * 0.32} r={rx * 0.3} fill="#fff" />
        <circle cx={x - rx * 0.3} cy={y + ry * 0.32} r={rx * 0.13} fill="#fff" opacity="0.85" />
      </g>
    );
  }
  return (
    <g className="cat-blink">
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#1c1412" />
      <ellipse cx={x} cy={y + ry * 0.35} rx={rx * 0.75} ry={ry * 0.45} fill="#3b2a24" opacity="0.8" />
      <circle cx={x + rx * 0.35} cy={y - ry * 0.4} r={rx * 0.36} fill="#fff" />
      <circle cx={x - rx * 0.35} cy={y + ry * 0.35} r={rx * 0.16} fill="#fff" opacity="0.8" />
    </g>
  );
}

function Face({ x, y, s = 1, c, sleepy = false }: { x: number; y: number; s?: number; c: Coat; sleepy?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {sleepy ? (
        <g stroke={c.line} strokeWidth="2" fill="none" strokeLinecap="round">
          <path d="M-20 0 q6 5 12 0" />
          <path d="M8 0 q6 5 12 0" />
        </g>
      ) : (
        <>
          <Eye x={-14} y={0} iris={c.iris} line={c.line} rx={c.iris ? 8.4 : 7} ry={c.iris ? 9 : 8.5} />
          <Eye x={14} y={0} iris={c.iris} line={c.line} rx={c.iris ? 8.4 : 7} ry={c.iris ? 9 : 8.5} />
        </>
      )}
      <ellipse cx="-24" cy="11" rx="5" ry="2.6" fill={c.inner} opacity="0.35" />
      <ellipse cx="24" cy="11" rx="5" ry="2.6" fill={c.inner} opacity="0.35" />
      {c.nose ? (
        <path d="M-4 7.4 q4 -2 8 0 q-0.8 3.2 -4 4.6 q-3.2 -1.4 -4 -4.6 Z" fill={c.nose} stroke={c.line} strokeWidth="0.8" strokeLinejoin="round" />
      ) : (
        <path d="M-2.6 8 h5.2 l-2.6 3 Z" fill={c.inner} stroke={c.line} strokeWidth="0.8" strokeLinejoin="round" />
      )}
      {c.nose && (
        <g fill={c.deep} opacity="0.55">
          {[[-9, 14], [-12, 16], [-7, 17], [9, 14], [12, 16], [7, 17]].map(([dx, dy], i) => (
            <circle key={i} cx={dx} cy={dy} r="0.7" />
          ))}
        </g>
      )}
      <path d="M0 11 q-2.5 3.5 -5.5 1.5 M0 11 q2.5 3.5 5.5 1.5" stroke={c.line} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <g stroke={c.line} strokeWidth="0.7" opacity="0.7" fill="none" strokeLinecap="round">
        <path d="M-12 9 C-24 6 -32 6 -40 8 M-12 12 C-24 12 -31 14 -38 18" />
        <path d="M12 9 C24 6 32 6 40 8 M12 12 C24 12 31 14 38 18" />
      </g>
    </g>
  );
}

/** Ears drawn as soft rounded triangles with pink insides. */
function Ear({ d, inner, c, base }: { d: string; inner: string; c: Coat; base?: number }) {
  // Tall-eared cats get their ears stretched upward from the base.
  const tf = c.tall && base !== undefined ? `translate(0 ${base}) scale(1 1.16) translate(0 ${-base})` : undefined;
  return (
    <g transform={tf}>
      <path d={d} fill={c.fur} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      <path d={inner} fill={c.inner} opacity={c.tall ? 0.9 : 0.75} />
      {c.tall && <path d={inner} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1" strokeDasharray="1 3" />}
    </g>
  );
}

/** A cat sitting side-on, upright and poised: front legs straight, haunch tucked, tail draped. */
/** The earlier flat drawing, kept for reference. */
export function LegacyLofiCatSitting({ coat = "snow", className = "", glow = true }: { coat?: LofiCoat; className?: string; glow?: boolean }) {
  const id = useId().replace(/:/g, "");
  const c = COATS[coat];
  // One continuous side-on silhouette: neck, a long curved back, the round
  // haunch resting on the seat, then the chest rising straight up in front.
  const body =
    "M92 96 C70 102 50 124 44 152 C38 178 44 200 64 208 C76 212 96 212 120 211 L148 211 C148 190 150 168 156 142 C160 126 158 112 150 102 Z";
  const head = fur(c, 128, 80, 46, 40, 20, 3.2);
  // tail drapes over the edge of the counter, tip curling up
  const tail = "M54 198 C38 200 26 210 24 224 C22 236 30 246 40 244 C46 242 44 236 38 234 C34 228 38 216 52 210 C58 207 62 204 60 200 Z";
  const foot = (x: number, w = 22) =>
    `M${x} 210 C${x - 1} 203 ${x + 4} 199 ${x + w / 2} 199 C${x + w - 4} 199 ${x + w + 1} 203 ${x + w} 210 C${x + w - 2} 214 ${x + 2} 214 ${x} 210 Z`;
  return (
    <svg viewBox="0 0 220 250" className={className} aria-hidden>
      <Defs id={id} c={c} />
      {glow && (
        <g filter={`url(#${id}-glow)`} opacity="0.55">
          <path d={body} fill="none" stroke="#ffc98a" strokeWidth="6" />
          <path d={head} fill="none" stroke="#ffc98a" strokeWidth="6" />
        </g>
      )}
      <ellipse cx="104" cy="213" rx="72" ry="6" fill="#000" opacity="0.25" />
      {/* tail */}
      <path className="cat-tail-sway" d={tail} fill={`url(#${id}-body)`} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      {/* far front paw: only its toes peek out beside the near one */}
      <path d={foot(140, 22)} transform="translate(0 -2)" fill={c.shade} stroke={c.line} strokeWidth="1.5" />
      {/* body */}
      <path d={body} fill={`url(#${id}-body)`} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      {c.stripe && (
        <g stroke={c.stripe} strokeWidth="3" strokeLinecap="round" opacity="0.55" fill="none">
          <path d="M60 122 q8 -6 16 -2 M50 142 q9 -6 18 -2 M48 162 q9 -5 18 -1" />
        </g>
      )}
      {/* soft shading down the back, light on the chest */}
      <path d="M56 128 C46 152 46 184 62 202" stroke={c.shade} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d={fur(c, 142, 126, 14, 26, 10, 3, -Math.PI * 0.5, Math.PI * 0.6)} fill={c.belly} opacity="0.9" />
      {/* the haunch: thigh curve with the back foot tucked in front of it */}
      <path d="M62 150 C80 134 110 140 116 166 C120 184 116 198 106 206" stroke={c.line} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <path d="M70 156 C86 148 104 154 108 170" stroke={c.shade} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.5" />
      <path d={foot(92, 30)} fill={c.fur} stroke={c.line} strokeWidth="1.8" />
      {/* near front leg: straight, weight on it */}
      <path d="M126 158 C125 178 125 194 126 205" stroke={c.line} strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M130 166 C129 182 129 194 130 202" stroke={c.shade} strokeWidth="3" strokeLinecap="round" opacity="0.45" fill="none" />
      <path d={foot(122, 26)} fill={c.fur} stroke={c.line} strokeWidth="1.8" />
      <path d="M131 206 v3.5 M137 206 v3.5 M143 206 v3.5 M102 206 v3.5 M108 206 v3.5 M114 206 v3.5" stroke={c.line} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
      <g transform="translate(130 88) scale(0.86) translate(-128 -80)">
      {/* ears */}
      <g className="cat-ear">
        <Ear c={c} base={56} d="M90 58 C86 36 92 20 100 16 C110 22 120 36 124 44 Z" inner="M96 50 C94 36 98 26 102 24 C108 30 114 38 116 44 Z" />
      </g>
      <Ear c={c} base={58} d="M142 42 C150 32 160 22 170 20 C176 30 176 48 172 64 Z" inner="M148 44 C154 36 162 29 167 28 C170 36 170 48 168 56 Z" />
      {/* head */}
      <path d={head} fill={`url(#${id}-head)`} stroke={c.line} strokeWidth="2" strokeLinejoin="round" />
      {c.stripe && (
        <g stroke={c.stripe} strokeWidth="2.4" strokeLinecap="round" opacity="0.55" fill="none">
          <path d="M122 42 v10 M130 40 v12 M138 42 v10" />
        </g>
      )}
      <Face x={140} y={84} s={0.9} c={c} />
      </g>
    </svg>
  );
}

/** Lying on its back, paws up, showing toe beans — pure contentment. */
/** The earlier flat drawing, kept for reference. */
export function LegacyLofiCatBelly({ coat = "snow", className = "" }: { coat?: LofiCoat; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = COATS[coat];
  const pawUp = (x: number, y: number, r: number) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M-11 40 C-13 14 -12 -6 0 -10 C12 -6 13 14 11 40 Z" fill={c.fur} stroke={c.line} strokeWidth="1.8" />
      <ellipse cx="0" cy="-6" rx="10" ry="9" fill={c.belly} stroke={c.line} strokeWidth="1.8" />
      <ellipse cx="0" cy="-3" rx="4.6" ry="3.6" fill="#ee9b9d" />
      <circle cx="-5.5" cy="-9.5" r="2" fill="#ee9b9d" />
      <circle cx="-1.8" cy="-11.6" r="2" fill="#ee9b9d" />
      <circle cx="2" cy="-11.6" r="2" fill="#ee9b9d" />
      <circle cx="5.6" cy="-9.5" r="2" fill="#ee9b9d" />
    </g>
  );
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden>
      <Defs id={id} c={c} />
      <ellipse cx="124" cy="182" rx="96" ry="9" fill="#000" opacity="0.28" />
      {pawUp(92, 68, -14)}
      {pawUp(134, 64, 10)}
      {pawUp(170, 92, 38)}
      {pawUp(188, 116, 62)}
      <g className="cat-breathe">
        <path className="cat-tail-flick" d="M182 150 C206 160 222 150 222 136 C222 126 212 124 208 132 C206 140 200 146 186 142 Z" fill={c.fur} stroke={c.line} strokeWidth="1.8" />
        <path d={fur(c, 122, 128, 72, 46, 22, 3.4)} fill={`url(#${id}-body)`} stroke={c.line} strokeWidth="2" />
        <path d={fur(c, 124, 120, 44, 28, 14, 2.6)} fill={c.belly} opacity="0.85" />
        {c.stripe && (
          <g stroke={c.stripe} strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none">
            <path d="M70 108 q6 8 2 16 M60 120 q6 8 2 16 M184 112 q-6 8 -2 16" />
          </g>
        )}
      </g>
      {/* head, tilted */}
      <g transform="rotate(-14 56 104)">
        <Ear c={c} base={80} d="M26 82 C20 62 26 50 34 46 C42 52 50 62 54 72 Z" inner="M31 76 C28 64 31 56 35 54 C40 58 45 64 48 71 Z" />
        <Ear c={c} base={82} d="M64 70 C70 58 80 48 90 46 C94 56 94 72 90 84 Z" inner="M70 70 C74 62 81 56 87 55 C89 62 89 72 87 79 Z" />
        <path d={fur(c, 58, 100, 38, 33, 16, 2.6)} fill={`url(#${id}-head)`} stroke={c.line} strokeWidth="2" />
        <Face x={58} y={102} s={0.8} c={c} sleepy />
      </g>
    </svg>
  );
}

/** Curled up asleep, a soft round loaf. */
/** The earlier flat drawing, kept for reference. */
export function LegacyLofiCatLoaf({ coat = "snow", className = "" }: { coat?: LofiCoat; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden>
      <Defs id={id} c={c} />
      <ellipse cx="114" cy="136" rx="92" ry="8" fill="#000" opacity="0.28" />
      <g className="cat-breathe">
        <path d={fur(c, 122, 96, 82, 38, 24, 3.4)} fill={`url(#${id}-body)`} stroke={c.line} strokeWidth="2" />
        <path d="M70 74 C96 62 140 60 176 70" stroke="#ffd29d" strokeOpacity="0.35" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M196 104 C200 124 170 138 120 138 C84 138 58 132 50 122 C66 126 92 128 120 127 C164 126 188 118 196 104 Z" fill={c.shade} stroke={c.line} strokeWidth="1.8" />
        {c.stripe && (
          <g stroke={c.stripe} strokeWidth="3" strokeLinecap="round" opacity="0.5" fill="none">
            <path d="M130 56 v12 M146 58 v12 M162 64 v10" />
          </g>
        )}
      </g>
      <Ear c={c} base={80} d="M38 82 C30 62 36 50 44 46 C52 52 60 62 64 72 Z" inner="M43 76 C39 64 42 56 46 54 C51 58 56 64 58 71 Z" />
      <Ear c={c} base={82} d="M78 68 C84 56 94 48 104 46 C108 56 108 72 104 84 Z" inner="M84 68 C88 60 95 55 101 54 C103 61 103 71 101 78 Z" />
      <path d={fur(c, 72, 100, 40, 32, 16, 2.6)} fill={`url(#${id}-head)`} stroke={c.line} strokeWidth="2" />
      <Face x={72} y={100} s={0.82} c={c} sleepy />
    </svg>
  );
}

/** Just the face — for the logo. */
/** The earlier flat drawing, kept for reference. */
export function LegacyLofiCatFace({ coat = "snow", className = "" }: { coat?: LofiCoat; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 100 96" className={className} aria-hidden>
      <Defs id={id} c={c} />
      <g className="cat-ear">
        <Ear c={c} base={44} d="M14 46 C8 24 14 10 22 6 C32 12 42 24 46 34 Z" inner="M20 40 C17 27 20 18 24 16 C30 20 36 27 39 34 Z" />
      </g>
      <Ear c={c} base={44} d="M54 34 C58 24 68 12 78 6 C86 10 92 24 86 46 Z" inner="M61 34 C64 27 70 20 76 16 C80 18 83 27 80 40 Z" />
      <path d={fur(c, 50, 56, 40, 34, 18, 2.8)} fill={`url(#${id}-head)`} stroke={c.line} strokeWidth="2.6" />
      <Face x={50} y={58} s={0.95} c={c} />
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * The cats the site uses now: the sticker-style house cat (see ChibiCat.tsx).
 * Same names as before, so every page picks them up.
 * ------------------------------------------------------------------------- */

export function LofiCatSitting({ className = "", glow = true }: { coat?: LofiCoat; className?: string; glow?: boolean }) {
  return <ChibiCat coat="snow" pose="sit" glow={glow} className={className} />;
}

export function LofiCatLoaf({ className = "" }: { coat?: LofiCoat; className?: string }) {
  return <ChibiCat coat="snow" pose="loaf" className={className} />;
}

/** Belly-up was retired; she naps instead. */
export function LofiCatBelly({ className = "" }: { coat?: LofiCoat; className?: string }) {
  return <ChibiCat coat="snow" pose="loaf" className={className} />;
}

export function LofiCatFace({ className = "" }: { coat?: LofiCoat; className?: string }) {
  return <ChibiFace coat="snow" className={className} />;
}
