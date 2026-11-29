/**
 * Sukoonless cats: original drawings made in code (no photos, no paintings,
 * no outside artwork). One cat, black or white, in a few natural poses:
 * walking, sitting, lying in a loaf and purring, playing with a ball of wool.
 */

export type Coat = "black" | "white";
export type Pose = "walk" | "sit" | "loaf" | "play";

const COATS: Record<Coat, { fur: string; edge: string; shade: string; eye: string; nose: string; inner: string }> = {
  black: { fur: "#0d0e11", edge: "#2c2d34", shade: "#191a1f", eye: "#d8b25a", nose: "#3a3237", inner: "#2a2228" },
  white: { fur: "#ece7df", edge: "#b8b0a5", shade: "#d6cfc4", eye: "#8fb08a", nose: "#d9a4a0", inner: "#e2bdb6" },
};

/** Side-view cat facing right. Animations are CSS classes defined in globals.css. */
export function CatFigure({ coat = "black", pose = "sit", className = "" }: { coat?: Coat; pose?: Pose; className?: string }) {
  const c = COATS[coat];
  const leg = { stroke: c.fur, strokeWidth: 5.5, strokeLinecap: "round" as const, fill: "none" };
  const farLeg = { ...leg, stroke: c.shade };
  const whiskers = (x: number, y: number) => (
    <g stroke={c.edge} strokeWidth="0.6" opacity="0.8">
      <path d={`M${x} ${y} l9 -1.5 M${x} ${y + 1.5} l9 1.5 M${x} ${y + 3} l8 3.5`} />
    </g>
  );

  if (pose === "walk") {
    return (
      <svg viewBox="0 0 120 72" className={className} aria-hidden>
        <g className="cat-bob">
          <path className="cat-tail" d="M29 37 C16 32 11 20 17 10" stroke={c.fur} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path className="cat-leg-a" d="M37 46 L35 65" {...farLeg} />
          <path className="cat-leg-b" d="M76 45 L75 65" {...farLeg} />
          <path d="M26 38 C26 28 44 25 60 27 C74 28 84 30 86 38 C88 46 80 50 66 50 C52 51 36 51 30 48 C27 46 26 42 26 38Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <path className="cat-leg-b" d="M43 46 L44 65" {...leg} />
          <path className="cat-leg-a" d="M82 45 L84 65" {...leg} />
          <path d="M78 32 C84 26 88 24 92 25 L95 36 C89 38 84 40 80 42 Z" fill={c.fur} />
          <g className="cat-ear">
            <path d="M89 23 L90 11 L97 19 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
            <path d="M91 20 L91.5 14 L95 18.5 Z" fill={c.inner} />
          </g>
          <path d="M98 18 L104 9 L106 22 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
          <circle cx="97" cy="28" r="9.5" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
          <ellipse cx="104" cy="31.5" rx="4.6" ry="3.6" fill={c.fur} />
          <ellipse className="cat-blink" cx="100.5" cy="26" rx="1.6" ry="1.9" fill={c.eye} />
          <circle cx="108.4" cy="30" r="0.9" fill={c.nose} />
          {whiskers(105, 32)}
        </g>
      </svg>
    );
  }

  if (pose === "loaf") {
    return (
      <svg viewBox="0 0 120 72" className={className} aria-hidden>
        <g className="cat-breathe">
          <path d="M24 62 C22 48 36 41 56 41 C74 41 86 47 88 56 C89 62 84 65 76 65 L30 65 C26 65 24 64 24 62Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <path d="M30 61 C34 69 62 69 82 64" stroke={c.fur} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <path d="M80 41 L81 29 L88 37 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
        <path d="M90 36 L96 28 L98 41 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
        <circle cx="89" cy="47" r="9.5" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
        <ellipse cx="95" cy="51" rx="4.2" ry="3.2" fill={c.fur} />
        <path d="M89 46 q2 1.6 4 0" stroke={c.eye} strokeWidth="1.1" fill="none" strokeLinecap="round" />
        <circle cx="99" cy="49.5" r="0.8" fill={c.nose} />
        {whiskers(96, 51)}
      </svg>
    );
  }

  if (pose === "play") {
    return (
      <svg viewBox="0 0 132 72" className={className} aria-hidden>
        <path className="cat-tail-up" d="M24 46 C14 40 12 26 20 18" stroke={c.fur} strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M34 52 L33 66" {...farLeg} />
        <path d="M22 52 C22 42 34 38 50 40 C66 42 78 48 84 54 C86 58 82 63 74 63 L34 63 C26 63 22 58 22 52Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
        <path d="M40 54 L41 66" {...leg} />
        <path d="M74 58 L72 66" {...farLeg} />
        <path className="cat-swipe" d="M80 56 L97 63" {...leg} />
        <path d="M83 45 L85 34 L91 42 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
        <path d="M92 41 L99 33 L100 46 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
        <circle cx="91" cy="52" r="9" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
        <ellipse cx="97.5" cy="55.5" rx="4.2" ry="3.2" fill={c.fur} />
        <ellipse cx="94.5" cy="50" rx="1.7" ry="2.1" fill={c.eye} />
        <circle cx="101.5" cy="54" r="0.8" fill={c.nose} />
        <g className="cat-yarn">
          <circle cx="115" cy="60" r="6.5" fill="#b9684f" />
          <path d="M109 58 C113 55 118 56 121 60 M110 62 C114 59 118 61 120 64 M113 54 C115 58 115 62 112 66" stroke="#8c4a37" strokeWidth="0.9" fill="none" />
        </g>
        <path d="M109 64 C100 69 88 66 78 69" stroke="#b9684f" strokeWidth="0.9" fill="none" />
      </svg>
    );
  }

  // sit
  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden>
      <path className="cat-tail-flick" d="M40 66 C54 70 72 70 88 64" stroke={c.fur} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M40 66 C30 66 28 52 36 44 C42 38 52 38 58 44 C62 50 62 66 52 66 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      <path d="M52 66 C54 52 56 40 62 32 C66 28 72 28 74 34 C76 44 72 58 70 66 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      <path d="M63 46 L62 66" {...leg} />
      <path d="M69 46 L69 66" {...leg} />
      <g className="cat-ear">
        <path d="M62 18 L63 6 L70 14 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
        <path d="M64 15 L64.5 9 L68 13.5 Z" fill={c.inner} />
      </g>
      <path d="M72 13 L78 5 L80 18 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.5" strokeLinejoin="round" />
      <circle cx="70.5" cy="23" r="9.5" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
      <ellipse cx="77" cy="26.5" rx="4.4" ry="3.4" fill={c.fur} />
      <ellipse className="cat-blink" cx="74" cy="21" rx="1.6" ry="1.9" fill={c.eye} />
      <circle cx="81" cy="25" r="0.9" fill={c.nose} />
      {whiskers(78, 27)}
    </svg>
  );
}

/** Small front-facing cat face (header, player). */
export function CatMascot({ className = "", sleepy = false, coat = "black" }: { className?: string; sleepy?: boolean; coat?: Coat }) {
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="23" fill="#1c1d22" stroke="#d49a6a66" />
      <g className="cat-ear">
        <path d="M11 22 L12 7 L22 15 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" strokeLinejoin="round" />
        <path d="M13.5 18 L14 11 L19 15 Z" fill={c.inner} />
      </g>
      <path d="M37 22 L36 7 L26 15 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M34.5 18 L34 11 L29 15 Z" fill={c.inner} />
      <ellipse cx="24" cy="27" rx="14" ry="12.5" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      {sleepy ? (
        <g stroke={c.eye} strokeWidth="1.3" fill="none" strokeLinecap="round">
          <path d="M16.5 25 q2.5 2 5 0" />
          <path d="M26.5 25 q2.5 2 5 0" />
        </g>
      ) : (
        <g className="cat-blink" fill={c.eye}>
          <ellipse cx="19" cy="25" rx="2.6" ry="3" />
          <ellipse cx="29" cy="25" rx="2.6" ry="3" />
          <ellipse cx="19" cy="25" rx="0.9" ry="2.4" fill="#0b0b0d" />
          <ellipse cx="29" cy="25" rx="0.9" ry="2.4" fill="#0b0b0d" />
        </g>
      )}
      <path d="M22.6 30 h2.8 l-1.4 1.6 Z" fill={c.nose} />
      <g stroke={c.edge} strokeWidth="0.5">
        <path d="M18 31 l-8 -1 M18 32.5 l-8 1.5 M30 31 l8 -1 M30 32.5 l8 1.5" />
      </g>
    </svg>
  );
}

/** A cat asleep in a loaf, gently breathing — empty states, end of lists. */
export function SleepingCat({ className = "", coat = "black" }: { className?: string; coat?: Coat }) {
  return <CatFigure coat={coat} pose="loaf" className={className} />;
}

/** Hero scene: a window at night, rain, the moon, a record player, and a cat seen from behind. */
export function WindowScene({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  const c = COATS.black;
  return (
    <svg viewBox="0 0 420 460" className={className} role="img" aria-label="A black cat sitting on a windowsill at night, watching the rain beside a record player">
      <defs>
        <linearGradient id="ws-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2230" />
          <stop offset="1" stopColor="#111215" />
        </linearGradient>
        <radialGradient id="ws-moon" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f3dcc4" />
          <stop offset="0.6" stopColor="#d49a6a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#d49a6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ws-lamp" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#d49a6a" stopOpacity="0.3" />
          <stop offset="1" stopColor="#d49a6a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="ws-glass">
          <path d="M70 380V170a140 140 0 0 1 280 0v210z" />
        </clipPath>
      </defs>
      <path d="M58 392V170a152 152 0 0 1 304 0v222z" fill="#16171b" stroke="#2a2b31" strokeWidth="2" />
      <g clipPath="url(#ws-glass)">
        <rect x="60" y="20" width="300" height="380" fill="url(#ws-sky)" />
        <circle cx="150" cy="120" r="70" fill="url(#ws-moon)" />
        <circle cx="150" cy="120" r="25" fill="#efd7bd" opacity="0.92" />
        {[[110, 200], [240, 70], [300, 120], [200, 170], [320, 220], [260, 160], [90, 80]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 1.2 : 1.7} fill="#eae6df" className="animate-twinkle" style={{ animationDelay: `${i * 0.6}s` }} />
        ))}
        <path d="M60 330h40v-40h22v25h18v-50h26v65h20v-30h30v40h24v-60h20v60h30v-35h28v45h22v80H60z" fill="#0d0e11" />
        {[[80, 315], [130, 300], [152, 290], [210, 325], [260, 300], [300, 330], [336, 320]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="4" height="5" fill="#d49a6a" opacity="0.6" />
        ))}
        <g stroke="#6c849a" strokeWidth="1" strokeLinecap="round" opacity="0.45" className="animate-rain">
          {Array.from({ length: 22 }).map((_, i) => {
            const x = 70 + ((i * 53) % 290);
            const y = 30 + ((i * 97) % 300);
            return <path key={i} d={`M${x} ${y}l-6 16`} />;
          })}
        </g>
      </g>
      <path d="M210 30v362M70 250h280" stroke="#2a2b31" strokeWidth="3" />
      <rect x="30" y="388" width="360" height="16" rx="3" fill="#1c1d22" stroke="#2a2b31" />
      <rect x="0" y="404" width="420" height="56" fill="url(#ws-lamp)" />

      {/* record player */}
      <g transform="translate(70 340)">
        <rect x="0" y="22" width="132" height="26" rx="4" fill="#24201c" stroke="#3a332b" />
        <g transform="translate(52 22)" className={spinning ? "animate-spin-slow" : ""} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <ellipse cx="0" cy="0" rx="46" ry="11" fill="#0b0c0e" stroke="#2a2b31" />
          <ellipse cx="0" cy="0" rx="12" ry="3" fill="#d49a6a" />
        </g>
        <path d="M118 14l-8 14-22 0" stroke="#9a968f" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="118" cy="14" r="3" fill="#9a968f" />
      </g>
      <g fill="#d49a6a" opacity="0.75">
        <g className="animate-float">
          <path d="M132 318v-22l10-3v20" stroke="#d49a6a" strokeWidth="1.6" fill="none" />
          <ellipse cx="129" cy="319" rx="4" ry="3" />
          <ellipse cx="139" cy="314" rx="4" ry="3" />
        </g>
      </g>

      {/* cat from behind, watching the rain */}
      <g>
        <path className="cat-tail-flick" d="M326 386 C352 390 372 384 374 370 C375 360 368 354 360 358" stroke={c.fur} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M266 389 C258 352 270 318 300 311 C330 318 342 352 334 389 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" />
        <path d="M282 388 C282 372 290 360 300 358 C310 360 318 372 318 388" fill="none" stroke={c.edge} strokeWidth="0.8" opacity="0.6" />
        <g className="cat-ear">
          <path d="M280 290 L282 258 L298 276 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" strokeLinejoin="round" />
        </g>
        <path d="M302 276 L318 258 L320 290 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" strokeLinejoin="round" />
        <ellipse cx="300" cy="294" rx="23" ry="21" fill={c.fur} stroke={c.edge} strokeWidth="1" />
      </g>
    </svg>
  );
}

export function Vinyl({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={`${className} ${spinning ? "animate-spin-slow" : ""}`} aria-hidden>
      <circle cx="20" cy="20" r="19" fill="#0b0c0e" stroke="#2a2b31" />
      <circle cx="20" cy="20" r="15" fill="none" stroke="#1d1e23" />
      <circle cx="20" cy="20" r="12" fill="none" stroke="#1d1e23" />
      <circle cx="20" cy="20" r="9.5" fill="none" stroke="#24252b" />
      <circle cx="20" cy="20" r="6.5" fill="#d49a6a" />
      <circle cx="20" cy="20" r="1.4" fill="#0b0c0e" />
      <path d="M8 13a14 14 0 0 1 6-6" stroke="#ffffff18" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Paw({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <ellipse cx="12" cy="16" rx="5" ry="4.2" />
      <ellipse cx="5.5" cy="10.5" rx="2.1" ry="2.7" />
      <ellipse cx="9.5" cy="6.5" rx="2.1" ry="2.8" />
      <ellipse cx="14.5" cy="6.5" rx="2.1" ry="2.8" />
      <ellipse cx="18.5" cy="10.5" rx="2.1" ry="2.7" />
    </svg>
  );
}


export function StaffDivider({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 40" preserveAspectRatio="none" className={className} aria-hidden>
      <g stroke="#2a2b31" strokeWidth="1">
        {[8, 14, 20, 26, 32].map((y) => (
          <path key={y} d={`M0 ${y} C150 ${y - 6}, 300 ${y + 6}, 600 ${y}`} fill="none" />
        ))}
      </g>
      <g fill="#d49a6a" opacity="0.8">
        <ellipse cx="140" cy="24" rx="4.5" ry="3.2" />
        <path d="M144 24V8" stroke="#d49a6a" strokeWidth="1.2" />
        <ellipse cx="300" cy="16" rx="4.5" ry="3.2" fill="#6c849a" />
        <path d="M304 16V2" stroke="#6c849a" strokeWidth="1.2" />
        <ellipse cx="460" cy="28" rx="4.5" ry="3.2" />
        <path d="M464 28V12l14 4" stroke="#d49a6a" strokeWidth="1.2" fill="none" />
      </g>
    </svg>
  );
}

/** Generative cover art for anything without a picture (deterministic by key). */
export function MoodArt({ seed, className = "", label }: { seed: number; className?: string; label?: string }) {
  const hues = [
    ["#1a2230", "#6c849a"],
    ["#22191a", "#d49a6a"],
    ["#171c22", "#8aa1b5"],
    ["#1f1a16", "#c98a5a"],
  ];
  const [bg, fg] = hues[seed % hues.length];
  const moonX = 40 + (seed % 220);
  const variant = (seed % 2) + 1;
  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={label ?? ""}>
      <rect width="320" height="180" fill={bg} />
      <circle cx={moonX} cy="58" r="44" fill={fg} opacity="0.12" />
      <circle cx={moonX} cy="58" r="16" fill={fg} opacity="0.5" />
      {Array.from({ length: 6 }).map((_, i) => (
        <path
          key={i}
          d={`M0 ${110 + i * 12} C 80 ${96 + i * 10 + (seed % 9)}, 180 ${140 - i * 4}, 320 ${112 + i * 9}`}
          fill="none"
          stroke={fg}
          strokeOpacity={0.12 + i * 0.05}
        />
      ))}
      {variant === 1 && (
        <g transform="translate(220 112)">
          <circle cx="40" cy="30" r="30" fill="#0b0c0e" stroke="#2a2b31" />
          <circle cx="40" cy="30" r="9" fill={fg} />
        </g>
      )}
      {variant === 2 && (
        <g transform="translate(230 70)" fill={fg} opacity="0.75">
          <path d="M10 60V20l26-8v40" stroke={fg} strokeWidth="2.5" fill="none" />
          <ellipse cx="6" cy="61" rx="7" ry="5" />
          <ellipse cx="32" cy="53" rx="7" ry="5" />
        </g>
      )}
    </svg>
  );
}
