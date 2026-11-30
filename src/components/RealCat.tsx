"use client";

/**
 * Painted cats, drawn in code: real proportions (small head, long neck line,
 * heavy haunch), layered shading, a fur-texture filter that roughens the edges
 * and speckles the coat, and glossy eyes. No outside artwork.
 */
import { useId } from "react";

export type RealCoat = "black" | "white" | "ginger";

const PAL: Record<RealCoat, { base: string; dark: string; light: string; rim: string; eye: string; inner: string; nose: string; speck: string }> = {
  black: { base: "#121216", dark: "#060608", light: "#2a2a31", rim: "#d49a6a", eye: "#d8b04c", inner: "#4b3a3f", nose: "#3d3034", speck: "0 0 0 0 0.75  0 0 0 0 0.72  0 0 0 0 0.7  0 0 0 0.05 0" },
  white: { base: "#e9e4dc", dark: "#b9b1a5", light: "#fbf8f3", rim: "#f3c999", eye: "#86ad94", inner: "#e2aaa6", nose: "#d99a98", speck: "0 0 0 0 0.45  0 0 0 0 0.4  0 0 0 0 0.35  0 0 0 0.09 0" },
  ginger: { base: "#c27a43", dark: "#7d4523", light: "#e8a66b", rim: "#f6cf9a", eye: "#9fb85a", inner: "#d99a8a", nose: "#b66c62", speck: "0 0 0 0 0.35  0 0 0 0 0.18  0 0 0 0 0.06  0 0 0 0.12 0" },
};

/** Shared filter: soft fur edge + painterly speckle. */
function FurDefs({ id, c }: { id: string; c: (typeof PAL)[RealCoat] }) {
  return (
    <defs>
      <filter id={`${id}-fur`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="1.6 0.35" numOctaves="2" seed="3" result="streak" />
        <feColorMatrix in="streak" type="matrix" values={c.speck} result="speck" />
        <feComposite in="speck" in2="d" operator="in" result="speckIn" />
        <feMerge>
          <feMergeNode in="d" />
          <feMergeNode in="speckIn" />
        </feMerge>
      </filter>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="0.3">
        <stop offset="0" stopColor={c.dark} />
        <stop offset="0.55" stopColor={c.base} />
        <stop offset="1" stopColor={c.light} />
      </linearGradient>
      <radialGradient id={`${id}-haunch`} cx="0.35" cy="0.35" r="0.6">
        <stop offset="0" stopColor={c.light} stopOpacity="0.55" />
        <stop offset="1" stopColor={c.light} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${id}-rim`} x1="1" y1="0" x2="0" y2="0">
        <stop offset="0" stopColor={c.rim} stopOpacity="0.55" />
        <stop offset="0.25" stopColor={c.rim} stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-eye`} cx="0.45" cy="0.4" r="0.6">
        <stop offset="0" stopColor="#fff6d0" />
        <stop offset="0.35" stopColor={c.eye} />
        <stop offset="1" stopColor="#3b2c10" />
      </radialGradient>
    </defs>
  );
}

const SIT_BODY =
  "M118 42 L121 15 L133 34 L145 12 L150 40 C157 45 161 53 163 60 L169 66 C165 72 159 75 152 75 C150 84 147 93 145 103 C150 121 152 143 150 167 C148 192 146 216 150 237 C152 244 159 246 160 251 L127 253 C121 251 121 245 125 240 C125 222 123 205 119 191 C112 206 104 226 108 244 C110 251 104 255 96 255 L60 255 C47 255 39 246 43 231 C46 199 56 159 78 130 C92 108 104 88 112 70 C114 58 114 49 118 42 Z";
const SIT_TAIL = "M66 252 C38 255 16 246 16 228 C16 214 30 208 36 216 C40 222 34 226 30 224 C28 236 40 244 66 243 Z";

/** A cat sitting in profile, facing right, tail curled at its paws. */
export function RealCatSitting({ coat = "black", className = "", blink = true }: { coat?: RealCoat; className?: string; blink?: boolean }) {
  const id = useId().replace(/:/g, "");
  const c = PAL[coat];
  return (
    <svg viewBox="0 0 200 262" className={className} aria-hidden>
      <FurDefs id={id} c={c} />
      <ellipse cx="100" cy="256" rx="78" ry="5" fill="#000" opacity="0.45" />
      <g filter={`url(#${id}-fur)`}>
        <path className="cat-tail-flick" d={SIT_TAIL} fill={`url(#${id}-body)`} />
        <path d={SIT_BODY} fill={`url(#${id}-body)`} />
        <path d={SIT_BODY} fill={`url(#${id}-rim)`} />
        <ellipse cx="78" cy="214" rx="34" ry="34" fill={`url(#${id}-haunch)`} />
        <path d="M150 168 C148 192 146 216 150 237" stroke={c.dark} strokeWidth="1.2" fill="none" opacity="0.6" />
        <path d="M119 191 C112 206 104 226 108 244" stroke={c.dark} strokeWidth="1.4" fill="none" opacity="0.5" />
      </g>
      {/* ears' inner */}
      <path d="M124 22 L131 35 L125 37 Z" fill={c.inner} opacity="0.55" />
      <path d="M144 20 L148 38 L141 36 Z" fill={c.inner} opacity="0.5" />
      {/* eye */}
      <g className={blink ? "cat-blink" : ""}>
        <path d="M146 50 C149 47 154 47 156 50 C154 53 149 54 146 50 Z" fill={`url(#${id}-eye)`} />
        <ellipse cx="151.5" cy="50.3" rx="0.9" ry="2.5" fill="#0a0a0a" />
        <circle cx="153" cy="49" r="0.75" fill="#fff" opacity="0.9" />
      </g>
      <path d="M166 66 L169 66 L167.5 68 Z" fill={c.nose} />
      <g stroke={coat === "black" ? "#9a968f" : "#7a726a"} strokeWidth="0.35" opacity="0.7" fill="none">
        <path d="M162 69 C176 66 186 66 196 68 M162 70.5 C175 70 185 72 194 76 M161 72 C172 74 180 79 186 86" />
      </g>
    </svg>
  );
}

/** A cat curled up asleep, seen from the side and slightly above, breathing slowly. */
export function RealCatCurled({ coat = "black", className = "" }: { coat?: RealCoat; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = PAL[coat];
  const lid = coat === "black" ? "#8a8590" : "#8c8277";
  return (
    <svg viewBox="0 0 230 150" className={className} aria-hidden>
      <FurDefs id={id} c={c} />
      <ellipse cx="118" cy="138" rx="96" ry="8" fill="#000" opacity="0.5" />
      <g className="cat-breathe">
        <g filter={`url(#${id}-fur)`}>
          {/* body */}
          <path d="M60 120 C44 92 62 52 112 46 C164 40 210 62 212 100 C214 126 186 138 140 138 C104 138 72 134 60 120 Z" fill={`url(#${id}-body)`} />
          <path d="M60 120 C44 92 62 52 112 46 C164 40 210 62 212 100" fill="none" stroke={c.rim} strokeOpacity="0.35" strokeWidth="2" />
          <ellipse cx="148" cy="84" rx="50" ry="28" fill={`url(#${id}-haunch)`} />
          {/* tail wrapping round the front */}
          <path d="M206 112 C204 134 168 144 120 143 C82 142 54 136 46 124 C60 128 90 133 120 132 C164 131 194 124 206 112 Z" fill={c.dark} />
          <path d="M206 112 C204 134 168 144 120 143 C82 142 54 136 46 124" fill="none" stroke={c.rim} strokeOpacity="0.25" strokeWidth="1.2" />
          {/* head resting on the tail */}
          <path d="M28 112 C22 88 36 70 60 68 C84 66 98 82 98 102 C98 122 80 134 60 133 C44 132 32 124 28 112 Z" fill={c.base} />
          <path d="M33 82 L22 50 L52 70 Z" fill={c.base} />
          <path d="M66 67 L80 40 L88 72 Z" fill={c.base} />
        </g>
        {/* contour where the head meets the body */}
        <path d="M96 90 C102 104 98 122 84 130" stroke={c.dark} strokeWidth="2.2" fill="none" opacity="0.8" />
        <path d="M33 82 L22 50 L52 70" stroke={c.rim} strokeOpacity="0.4" strokeWidth="1.2" fill="none" strokeLinejoin="round" />
        <path d="M66 67 L80 40 L88 72" stroke={c.rim} strokeOpacity="0.4" strokeWidth="1.2" fill="none" strokeLinejoin="round" />
        <path d="M30 78 L25 57 L45 70 Z" fill={c.inner} opacity="0.55" />
        <path d="M70 67 L79 48 L84 70 Z" fill={c.inner} opacity="0.5" />
        {/* closed eyes, nose, a soft muzzle */}
        <ellipse cx="62" cy="110" rx="12" ry="8" fill={c.light} opacity="0.25" />
        <path d="M44 100 C47 103.5 52 103.5 55 100.5" stroke={lid} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M66 98 C69 101.5 74 101.5 77 98.5" stroke={lid} strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M59 108 l3 0 l-1.5 1.9 Z" fill={c.nose} />
        <g stroke={lid} strokeWidth="0.35" opacity="0.6">
          <path d="M56 110 C46 109 38 111 30 115 M57 112 C48 113 41 117 35 122 M66 110 C76 108 86 110 94 113" fill="none" />
        </g>
        {/* tucked front paw */}
        <ellipse cx="88" cy="128" rx="13" ry="6" fill={c.light} opacity="0.45" filter={`url(#${id}-fur)`} />
      </g>
    </svg>
  );
}

/** A clean, flat silhouette of the sitting cat — the logo mark. */
export function CatIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="10 8 160 250" className={className} aria-hidden>
      <path d={SIT_TAIL} fill="currentColor" />
      <path d={SIT_BODY} fill="currentColor" />
      <path d="M146 50 C149 47 154 47 156 50 C154 53 149 54 146 50 Z" fill="#d49a6a" />
    </svg>
  );
}

/* ---------------------------------------------------------------- paw */

/** A cat's front paw from below, pads pressed against glass. */
export function RealPaw({ coat = "black", pressed = false, className = "" }: { coat?: RealCoat; pressed?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = PAL[coat];
  const pad = coat === "black" ? ["#5a474e", "#2c2226"] : ["#f1b7b2", "#c98482"];
  const s = pressed ? 1.08 : 1;
  return (
    <svg viewBox="0 0 160 240" className={className} aria-hidden>
      <FurDefs id={id} c={c} />
      <defs>
        <radialGradient id={`${id}-pad`} cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor={pressed ? "#fff" : pad[0]} stopOpacity={pressed ? 0.35 : 1} />
          <stop offset="0.25" stopColor={pad[0]} />
          <stop offset="1" stopColor={pad[1]} />
        </radialGradient>
      </defs>
      {/* forearm + paw */}
      <g filter={`url(#${id}-fur)`}>
        <path d="M44 240 C40 180 34 130 30 96 C26 58 46 26 80 24 C114 22 134 54 130 94 C126 130 120 180 116 240 Z" fill={`url(#${id}-body)`} />
        <path d="M44 240 C40 180 34 130 30 96 C26 58 46 26 80 24 C114 22 134 54 130 94 C126 130 120 180 116 240 Z" fill={`url(#${id}-rim)`} />
      </g>
      {/* toe beans + main pad, squashed when pressed */}
      <g style={{ transform: `scale(${s})`, transformOrigin: "80px 80px", transition: "transform .18s cubic-bezier(.3,1.6,.5,1)" }}>
        <path d="M58 92 C58 80 70 74 80 74 C90 74 102 80 102 92 C102 104 92 110 80 110 C68 110 58 104 58 92 Z" fill={`url(#${id}-pad)`} />
        <ellipse cx="54" cy="66" rx="9" ry="11" fill={`url(#${id}-pad)`} transform="rotate(-18 54 66)" />
        <ellipse cx="70" cy="52" rx="9" ry="11.5" fill={`url(#${id}-pad)`} transform="rotate(-6 70 52)" />
        <ellipse cx="90" cy="52" rx="9" ry="11.5" fill={`url(#${id}-pad)`} transform="rotate(6 90 52)" />
        <ellipse cx="106" cy="66" rx="9" ry="11" fill={`url(#${id}-pad)`} transform="rotate(18 106 66)" />
        {/* glossy highlights */}
        <g fill="#fff" opacity={pressed ? 0.45 : 0.22}>
          <ellipse cx="72" cy="84" rx="8" ry="3" />
          <ellipse cx="51" cy="61" rx="3" ry="2" />
          <ellipse cx="67" cy="47" rx="3" ry="2" />
          <ellipse cx="87" cy="47" rx="3" ry="2" />
          <ellipse cx="103" cy="61" rx="3" ry="2" />
        </g>
      </g>
    </svg>
  );
}

/** The foggy print a paw leaves on glass. */
export function PawFog({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="30 30 100 90" className={className} aria-hidden>
      <defs>
        <filter id="pawfog-blur">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      <g fill="#eae6df" opacity="0.32" filter="url(#pawfog-blur)">
        <path d="M58 92 C58 80 70 74 80 74 C90 74 102 80 102 92 C102 104 92 110 80 110 C68 110 58 104 58 92 Z" />
        <ellipse cx="54" cy="66" rx="9" ry="11" transform="rotate(-18 54 66)" />
        <ellipse cx="70" cy="52" rx="9" ry="11.5" transform="rotate(-6 70 52)" />
        <ellipse cx="90" cy="52" rx="9" ry="11.5" transform="rotate(6 90 52)" />
        <ellipse cx="106" cy="66" rx="9" ry="11" transform="rotate(18 106 66)" />
      </g>
    </svg>
  );
}
