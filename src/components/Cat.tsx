/**
 * Small jazz-club props drawn in code (record, paw, staff, mood art) and the
 * night window scene. The cats themselves live in RealCat.tsx.
 */

import { RealCatCurled, type RealCoat } from "./RealCat";

/** A painted cat asleep — empty states, end of lists, footer. */
export function SleepingCat({ className = "", coat = "black" }: { className?: string; coat?: RealCoat }) {
  return <RealCatCurled coat={coat} className={className} />;
}

/** Hero scene: a window at night, rain, the moon, a record player, and a cat seen from behind. */
export function WindowScene({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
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
