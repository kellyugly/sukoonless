/**
 * Small jazz-club props drawn in code (record, paw, staff, mood art).
 * The cats live in RealCat.tsx; the hero scene in LofiScene.tsx.
 */

import { LofiCatLoaf, type LofiCoat } from "./LofiCat";

/** A painted cat asleep — empty states, end of lists, footer. */
export function SleepingCat({ className = "", coat = "snow" }: { className?: string; coat?: LofiCoat }) {
  return <LofiCatLoaf coat={coat} className={className} />;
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
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className={className} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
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
