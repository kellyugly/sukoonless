/**
 * Sukoonless cats: original drawings made in code (no photos, no paintings,
 * no outside artwork). Soft, round and a little chubby: big heads, fluffy
 * tails, bean paws. One cat, black or white, in natural poses — walking,
 * sitting with a slow blink, grooming a paw, loafing and purring, and
 * wiggling before pouncing on a ball of wool.
 */

export type Coat = "black" | "white";
export type Pose = "walk" | "sit" | "groom" | "loaf" | "play";

interface Palette {
  fur: string;
  edge: string;
  shade: string;
  light: string;
  eye: string;
  pupil: string;
  nose: string;
  inner: string;
  blush: string;
  lid: string;
}

const COATS: Record<Coat, Palette> = {
  black: { fur: "#15161a", edge: "#34353d", shade: "#0c0d10", light: "#26272e", eye: "#e8c25e", pupil: "#0b0b0d", nose: "#4a3a40", inner: "#4a3640", blush: "#d98a8a", lid: "#8a8790" },
  white: { fur: "#f3efe8", edge: "#c9c1b5", shade: "#ddd6cb", light: "#ffffff", eye: "#8db6a0", pupil: "#1d2a24", nose: "#e7a3a3", inner: "#f0c2bf", blush: "#f0a6a6", lid: "#9b9389" },
};

/* ------------------------------------------------------------- face bits */

function Ear({ d, inner, c }: { d: string; inner: string; c: Palette }) {
  return (
    <>
      <path d={d} fill={c.fur} stroke={c.edge} strokeWidth="0.7" strokeLinejoin="round" />
      <path d={inner} fill={c.inner} />
    </>
  );
}

function Eye({ x, y, c, r = 1 }: { x: number; y: number; c: Palette; r?: number }) {
  return (
    <g className="cat-blink">
      <ellipse cx={x} cy={y} rx={2.9 * r} ry={3.4 * r} fill={c.eye} />
      <ellipse cx={x + 0.2} cy={y + 0.2} rx={1.2 * r} ry={2.6 * r} fill={c.pupil} />
      <circle cx={x + 0.9 * r} cy={y - 1.2 * r} r={0.85 * r} fill="#fff" />
    </g>
  );
}

function SleepyEye({ x, y, c }: { x: number; y: number; c: Palette }) {
  return <path d={`M${x - 2.6} ${y} q2.6 2.2 5.2 0`} stroke={c.lid} strokeWidth="1.2" fill="none" strokeLinecap="round" />;
}

function Muzzle({ x, y, c }: { x: number; y: number; c: Palette }) {
  return (
    <g>
      <path d={`M${x - 1.6} ${y} h3.2 l-1.6 1.9 Z`} fill={c.nose} />
      <path d={`M${x} ${y + 1.9} q-1.6 1.8 -3.2 0.5 M${x} ${y + 1.9} q1.6 1.8 3.2 0.5`} stroke={c.edge} strokeWidth="0.7" fill="none" strokeLinecap="round" />
      <g stroke={c.edge} strokeWidth="0.45" opacity="0.9">
        <path d={`M${x - 4} ${y + 1} l-10 -2 M${x - 4} ${y + 2.4} l-10 1 M${x + 4} ${y + 1} l10 -2 M${x + 4} ${y + 2.4} l10 1`} />
      </g>
    </g>
  );
}

function Blush({ x, y, c }: { x: number; y: number; c: Palette }) {
  return <ellipse cx={x} cy={y} rx="2.6" ry="1.4" fill={c.blush} opacity="0.35" />;
}

/** Leg with a little bean paw, rotating from the hip. */
function Leg({ x, top, bottom, c, far = false, cls = "" }: { x: number; top: number; bottom: number; c: Palette; far?: boolean; cls?: string }) {
  const fill = far ? c.shade : c.fur;
  return (
    <g className={cls}>
      <rect x={x - 4.5} y={top} width="9" height={bottom - top} rx="4.5" fill={fill} stroke={far ? "none" : c.edge} strokeWidth="0.5" />
      <ellipse cx={x + 1.2} cy={bottom - 1} rx="5.6" ry="3.4" fill={fill} stroke={far ? "none" : c.edge} strokeWidth="0.5" />
    </g>
  );
}

/* --------------------------------------------------------------- figure */

/** Cat facing right. Animations are CSS classes defined in globals.css. */
export function CatFigure({ coat = "black", pose = "sit", className = "" }: { coat?: Coat; pose?: Pose; className?: string }) {
  const c = COATS[coat];

  if (pose === "walk") {
    return (
      <svg viewBox="0 0 132 84" className={className} aria-hidden>
        <g className="cat-bob">
          <path className="cat-tail" d="M36 48 C22 47 13 37 15 22 C16 14 25 13 25 20 C24 30 29 38 41 41 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <Leg x={44} top={56} bottom={80} c={c} far cls="cat-leg-a" />
          <Leg x={80} top={56} bottom={80} c={c} far cls="cat-leg-b" />
          <path d="M30 51 C30 39 44 34 60 34 C78 34 91 40 91 51 C91 62 79 67 61 67 C43 67 30 63 30 51 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <path d="M40 40 C50 36 66 35 78 38" stroke={c.light} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
          <Leg x={52} top={58} bottom={80} c={c} cls="cat-leg-b" />
          <Leg x={86} top={56} bottom={80} c={c} cls="cat-leg-a" />
          <g className="cat-ear">
            <Ear c={c} d="M87 27 Q85 11 93 13 Q98 17 99 22 Z" inner="M89 24 Q88 15 93 16 Q96 19 96 22 Z" />
          </g>
          <Ear c={c} d="M103 21 Q107 9 114 13 Q116 22 114 29 Z" inner="M105 21 Q108 13 112 15 Q113 21 112 26 Z" />
          <circle cx="100" cy="35" r="16.5" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <path d="M85 41 l-3 3 l4 0 l-2 3 l5 -1.5" fill={c.fur} />
          <Eye x={98} y={33} c={c} />
          <Eye x={108.5} y={33} c={c} r={0.9} />
          <Blush x={95} y={39} c={c} />
          <Blush x={111} y={39} c={c} />
          <Muzzle x={104} y={38.5} c={c} />
        </g>
      </svg>
    );
  }

  if (pose === "loaf") {
    return (
      <svg viewBox="0 0 120 84" className={className} aria-hidden>
        <g className="cat-breathe">
          <path d="M22 78 C18 60 34 47 56 47 C77 47 92 56 94 69 C95 75 90 79 82 79 L30 79 C25 79 22 79 22 78 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <path d="M34 54 C44 49 60 48 72 51" stroke={c.light} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>
        <path d="M28 75 C32 86 72 86 90 77 C94 75 92 70 88 72 C72 79 46 79 34 72 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
        <Ear c={c} d="M78 47 Q76 33 84 35 Q88 39 89 43 Z" inner="M80 45 Q79 37 83 38 Q86 41 86 44 Z" />
        <Ear c={c} d="M93 42 Q97 31 104 35 Q106 43 104 49 Z" inner="M95 42 Q98 35 102 37 Q103 42 102 46 Z" />
        <circle cx="90" cy="56" r="15" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
        <SleepyEye x={85} y={56} c={c} />
        <SleepyEye x={95.5} y={56} c={c} />
        <Blush x={83} y={61} c={c} />
        <Blush x={98} y={61} c={c} />
        <Muzzle x={90.3} y={60} c={c} />
      </svg>
    );
  }

  if (pose === "play") {
    return (
      <svg viewBox="0 0 144 84" className={className} aria-hidden>
        <g className="cat-wiggle">
          <path className="cat-tail-up" d="M28 56 C16 50 12 36 18 24 C21 18 28 20 26 26 C22 35 26 46 34 50 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <Leg x={36} top={58} bottom={78} c={c} far />
          <path d="M22 60 C20 46 32 40 50 42 C68 44 82 52 88 62 C90 68 84 72 74 72 L36 72 C28 72 22 68 22 60 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
          <Leg x={44} top={60} bottom={78} c={c} />
        </g>
        <Leg x={78} top={64} bottom={78} c={c} far />
        <g className="cat-swipe">
          <rect x="84" y="66" width="20" height="8.5" rx="4.25" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
          <ellipse cx="104" cy="70" rx="4.4" ry="4" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
        </g>
        <Ear c={c} d="M84 52 Q82 38 90 40 Q94 44 95 48 Z" inner="M86 50 Q85 42 89 43 Q92 46 92 49 Z" />
        <Ear c={c} d="M98 47 Q102 36 109 40 Q111 48 109 54 Z" inner="M100 47 Q103 40 107 42 Q108 47 107 51 Z" />
        <circle cx="96" cy="60" r="14.5" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
        <Eye x={92} y={59} c={c} r={1.1} />
        <Eye x={101.5} y={59} c={c} r={1} />
        <Muzzle x={97} y={64} c={c} />
        <g className="cat-yarn">
          <circle cx="126" cy="72" r="7.5" fill="#c4775c" />
          <path d="M119 70 C123 66 129 67 133 72 M120 75 C124 71 129 73 132 77 M123 65 C126 70 126 75 122 79" stroke="#924f3a" strokeWidth="0.9" fill="none" />
        </g>
        <path d="M119 77 C108 82 94 79 84 82" stroke="#c4775c" strokeWidth="0.9" fill="none" />
      </svg>
    );
  }

  // sit & groom share the body
  const groom = pose === "groom";
  return (
    <svg viewBox="0 0 120 92" className={className} aria-hidden>
      <path className="cat-tail-flick" d="M40 86 C54 93 84 93 98 84 C103 81 100 76 95 78 C82 85 58 86 44 81 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      <path d="M38 86 C28 86 27 67 35 57 C42 48 51 45 61 45 C72 45 80 51 84 61 C88 72 86 86 77 86 Z" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      <path d="M56 56 C58 66 66 68 70 58" fill={c.light} opacity="0.35" />
      <Leg x={56} top={64} bottom={86} c={c} />
      {!groom && <Leg x={68} top={64} bottom={86} c={c} />}
      <g className={groom ? "cat-groom-head" : "cat-head-tilt"}>
        <g className="cat-ear">
          <Ear c={c} d="M51 27 Q48 9 58 11 Q63 15 65 19 Z" inner="M53 24 Q52 14 57 15 Q61 18 62 21 Z" />
        </g>
        <Ear c={c} d="M70 18 Q76 7 84 11 Q86 20 83 28 Z" inner="M72 19 Q77 11 81 14 Q82 20 80 25 Z" />
        <circle cx="67" cy="34" r="18" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
        <path d="M51 42 l-3 2.5 l4 0.5 l-2 3 l5 -1" fill={c.fur} />
        <path d="M83 42 l3 2.5 l-4 0.5 l2 3 l-5 -1" fill={c.fur} />
        {groom ? (
          <>
            <SleepyEye x={61} y={33} c={c} />
            <SleepyEye x={73} y={33} c={c} />
          </>
        ) : (
          <>
            <Eye x={61} y={32.5} c={c} />
            <Eye x={73} y={32.5} c={c} />
          </>
        )}
        <Blush x={57} y={39} c={c} />
        <Blush x={77} y={39} c={c} />
        <Muzzle x={67} y={38} c={c} />
        {groom && <path d="M65.5 42.5 q1.5 2.6 3 0" fill="#e58f97" />}
      </g>
      {groom && (
        <g className="cat-groom-paw">
          <rect x="63" y="44" width="9" height="22" rx="4.5" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
          <ellipse cx="68" cy="45" rx="5.4" ry="4" fill={c.fur} stroke={c.edge} strokeWidth="0.5" />
        </g>
      )}
    </svg>
  );
}

/** Small front-facing cat face (header). */
export function CatMascot({ className = "", sleepy = false, coat = "black" }: { className?: string; sleepy?: boolean; coat?: Coat }) {
  const c = COATS[coat];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="23" fill="#1f2026" stroke="#d49a6a66" />
      <g className="cat-ear">
        <Ear c={c} d="M9 24 Q7 7 16 9 Q20 12 22 15 Z" inner="M11 21 Q10 12 15 12 Q18 14 19 16 Z" />
      </g>
      <Ear c={c} d="M39 24 Q41 7 32 9 Q28 12 26 15 Z" inner="M37 21 Q38 12 33 12 Q30 14 29 16 Z" />
      <ellipse cx="24" cy="27.5" rx="15" ry="13.5" fill={c.fur} stroke={c.edge} strokeWidth="0.6" />
      {sleepy ? (
        <>
          <SleepyEye x={18.5} y={26} c={c} />
          <SleepyEye x={29.5} y={26} c={c} />
        </>
      ) : (
        <>
          <Eye x={18.5} y={26} c={c} r={1.05} />
          <Eye x={29.5} y={26} c={c} r={1.05} />
        </>
      )}
      <Blush x={14.5} y={32} c={c} />
      <Blush x={33.5} y={32} c={c} />
      <Muzzle x={24} y={31} c={c} />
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
        <path className="cat-tail-flick" d="M322 386 C350 392 376 386 378 368 C379 356 368 350 362 356 C358 360 364 364 366 368 C364 378 346 380 324 378 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" />
        <path d="M262 389 C254 352 268 320 300 314 C332 320 346 352 338 389 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" />
        <path d="M276 340 C284 326 294 322 300 322" stroke={c.light} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
        <g className="cat-ear">
          <path d="M276 292 Q272 258 290 262 Q298 270 300 278 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" strokeLinejoin="round" />
        </g>
        <path d="M300 278 Q302 270 310 262 Q328 258 324 292 Z" fill={c.fur} stroke={c.edge} strokeWidth="1" strokeLinejoin="round" />
        <ellipse className="cat-head-tilt" cx="300" cy="296" rx="27" ry="24" fill={c.fur} stroke={c.edge} strokeWidth="1" />
        <path d="M273 300 l-5 3 l6 1 l-3 4 l7 -2" fill={c.fur} />
        <path d="M327 300 l5 3 l-6 1 l3 4 l-7 -2" fill={c.fur} />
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
