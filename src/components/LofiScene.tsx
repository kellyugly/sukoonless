"use client";

/**
 * Hero scene in the late-night lo-fi anime style: a dim room, a big window on a
 * rainy city, a cat on the sill watching it, a desk with a lamp, a record
 * player and a steaming mug. Original artwork drawn in SVG; ambient motion is
 * CSS (rain, drifting notes, a shimmer across the glass, vinyl glow, steam).
 */
import { seeded } from "@/lib/media";

const W = 640;
const H = 520;
// window rectangle
const WX = 176;
const WY = 46;
const WW = 372;
const WH = 290;

export function LofiScene({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  const rnd = seeded(42);
  const drops = Array.from({ length: 46 }, (_, i) => ({
    x: WX + 6 + rnd() * (WW - 12),
    len: 10 + rnd() * 16,
    delay: -(rnd() * 1.4),
    dur: 0.75 + rnd() * 0.6,
    o: 0.25 + rnd() * 0.35,
    k: i,
  }));
  const beads = Array.from({ length: 26 }, () => ({ x: WX + 8 + rnd() * (WW - 16), y: WY + 10 + rnd() * (WH - 20), r: 0.8 + rnd() * 1.8 }));
  const lit = Array.from({ length: 60 }, () => ({ x: WX + rnd() * WW, y: WY + 170 + rnd() * 110, w: 2 + rnd() * 3, h: 2 + rnd() * 3, o: 0.35 + rnd() * 0.6 }));
  const bokeh = Array.from({ length: 14 }, () => ({ x: WX + rnd() * WW, y: WY + 150 + rnd() * 120, r: 4 + rnd() * 10, warm: rnd() > 0.35 }));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="A cat sitting on a windowsill in a dim room at night, watching rain over the city, beside a desk with a lamp, a record player and a cup of tea">
      <defs>
        <linearGradient id="lf-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#15161c" />
          <stop offset="1" stopColor="#0e0f13" />
        </linearGradient>
        <linearGradient id="lf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#18223a" />
          <stop offset="0.55" stopColor="#262640" />
          <stop offset="0.85" stopColor="#3c2c36" />
          <stop offset="1" stopColor="#4a3030" />
        </linearGradient>
        <radialGradient id="lf-moon" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f6e3c8" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#d49a6a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#d49a6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lf-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffcf96" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#d49a6a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#d49a6a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lf-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2a1f" />
          <stop offset="0.12" stopColor="#2b1f17" />
          <stop offset="1" stopColor="#140f0c" />
        </linearGradient>
        <linearGradient id="lf-curtain" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1b1a22" />
          <stop offset="0.3" stopColor="#2b2633" />
          <stop offset="0.55" stopColor="#1d1b24" />
          <stop offset="0.8" stopColor="#2a2532" />
          <stop offset="1" stopColor="#18171e" />
        </linearGradient>
        <linearGradient id="lf-shimmer" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff3e0" stopOpacity="0.18" />
          <stop offset="0.65" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lf-vinylglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#d49a6a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#d49a6a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lf-vignette" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.55" />
        </radialGradient>
        <filter id="lf-blur4"><feGaussianBlur stdDeviation="4" /></filter>
        <filter id="lf-blur2"><feGaussianBlur stdDeviation="1.6" /></filter>
        <clipPath id="lf-glass">
          <rect x={WX} y={WY} width={WW} height={WH} rx="4" />
        </clipPath>
      </defs>

      {/* room */}
      <rect width={W} height={H} fill="url(#lf-wall)" />
      <g stroke="#1b1c23" strokeWidth="1.2">
        {[60, 600].map((x) => (
          <path key={x} d={`M${x} 0V420`} />
        ))}
      </g>

      {/* the city through the window */}
      <g clipPath="url(#lf-glass)">
        <rect x={WX} y={WY} width={WW} height={WH} fill="url(#lf-sky)" />
        <circle cx={WX + 92} cy={WY + 74} r="64" fill="url(#lf-moon)" />
        <circle cx={WX + 92} cy={WY + 74} r="21" fill="#f3dcc0" opacity="0.9" />
        <g fill="#cfd8e6" opacity="0.07" filter="url(#lf-blur4)">
          <ellipse cx={WX + 220} cy={WY + 70} rx="90" ry="14" />
          <ellipse cx={WX + 120} cy={WY + 120} rx="110" ry="12" />
        </g>
        {/* far skyline */}
        <path d={`M${WX} ${WY + 200} h30 v-22 h18 v14 h26 v-34 h20 v26 h34 v-16 h22 v30 h28 v-44 h16 v40 h30 v-20 h24 v28 h22 v-30 h18 v24 h26 v-12 h20 v${WH} H${WX}Z`} fill="#1b2034" />
        {/* mid skyline */}
        <path d={`M${WX} ${WY + 236} h24 v-30 h36 v20 h20 v-52 h30 v58 h22 v-22 h34 v34 h18 v-70 h8 v-8 h16 v8 h6 v66 h28 v-38 h30 v44 h22 v-26 h24 v36 h34 v${WH} H${WX}Z`} fill="#141826" />
        {lit.map((l, i) => (
          <rect key={i} x={l.x} y={l.y} width={l.w} height={l.h} fill={i % 5 === 0 ? "#9fb6cc" : "#e9b27c"} opacity={l.o} />
        ))}
        {/* near rooftops */}
        <path d={`M${WX} ${WY + 262} h60 v-18 h12 v-10 h10 v10 h40 v24 h70 v-34 h46 v30 h60 v-14 h74 v${WH} H${WX}Z`} fill="#0d0f17" />
        <g filter="url(#lf-blur4)">
          {bokeh.map((b, i) => (
            <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={b.warm ? "#e9a86c" : "#7f9bb8"} opacity="0.28" className="lofi-twinkle" style={{ animationDelay: `${i * 0.7}s` }} />
          ))}
        </g>
        {/* rain */}
        <g stroke="#a9bcd4" strokeLinecap="round">
          {drops.map((d) => (
            <path
              key={d.k}
              d={`M${d.x} ${WY - 30} l-3 ${d.len}`}
              strokeWidth={d.k % 3 === 0 ? 1.1 : 0.7}
              opacity={d.o}
              className="lofi-drop"
              style={{ animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }}
            />
          ))}
        </g>
        {/* droplets resting on the glass */}
        {beads.map((b, i) => (
          <g key={i}>
            <circle cx={b.x} cy={b.y} r={b.r} fill="#cfe0f2" opacity="0.22" />
            <circle cx={b.x - b.r * 0.3} cy={b.y - b.r * 0.3} r={b.r * 0.35} fill="#fff" opacity="0.5" />
            {i % 4 === 0 && <path d={`M${b.x} ${b.y + b.r} q1 10 -0.5 20`} stroke="#cfe0f2" strokeWidth="0.6" opacity="0.18" fill="none" />}
          </g>
        ))}
        {/* soft warm shimmer sweeping across the pane */}
        <rect x={WX - WW} y={WY} width={WW} height={WH} fill="url(#lf-shimmer)" className="lofi-shimmer" />
      </g>

      {/* window frame */}
      <rect x={WX} y={WY} width={WW} height={WH} rx="4" fill="none" stroke="#26272f" strokeWidth="10" />
      <path d={`M${WX + WW / 2} ${WY}V${WY + WH} M${WX} ${WY + 128}H${WX + WW}`} stroke="#26272f" strokeWidth="7" />
      <path d={`M${WX - 5} ${WY - 5}H${WX + WW + 5}`} stroke="#3a3b45" strokeWidth="1.5" opacity="0.6" />

      {/* curtains */}
      <path d={`M${WX - 42} 30 C${WX - 30} 140 ${WX - 46} 260 ${WX - 20} 352 L${WX + 18} 352 C${WX + 2} 260 ${WX + 12} 140 ${WX + 4} 30 Z`} fill="url(#lf-curtain)" />
      <path d={`M${WX + WW - 4} 30 C${WX + WW - 12} 140 ${WX + WW - 2} 260 ${WX + WW - 18} 352 L${WX + WW + 22} 352 C${WX + WW + 46} 260 ${WX + WW + 30} 140 ${WX + WW + 42} 30 Z`} fill="url(#lf-curtain)" />
      <rect x={WX - 52} y="24" width={WW + 104} height="7" rx="3.5" fill="#2c2d35" />

      {/* sill */}
      <rect x={WX - 22} y={WY + WH + 4} width={WW + 44} height="16" rx="3" fill="#24252c" />
      <rect x={WX - 22} y={WY + WH + 4} width={WW + 44} height="3" fill="#3a3b45" opacity="0.7" />

      {/* hanging plant */}
      <g>
        <path d="M110 0V58" stroke="#3a3b45" strokeWidth="1.2" />
        <path d="M92 58 h36 l-5 24 h-26 Z" fill="#3b2c26" />
        <g fill="#3f5a4a">
          {[
            [100, 84, -20], [112, 96, 10], [96, 110, -30], [118, 124, 20], [104, 138, -15], [92, 150, -40], [122, 150, 30], [108, 168, 0],
          ].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx="7" ry="4" transform={`rotate(${r} ${x} ${y})`} opacity={0.75 + (i % 3) * 0.08} />
          ))}
        </g>
        <path d="M108 82 C100 110 120 130 104 170" stroke="#2f4438" strokeWidth="1.2" fill="none" />
      </g>

      {/* the cat on the sill, watching the rain (seen from behind) */}
      <g transform={`translate(${WX + WW - 128} ${WY + WH - 116})`}>
        <ellipse cx="44" cy="120" rx="44" ry="4" fill="#000" opacity="0.35" />
        <path className="cat-tail-flick" d="M66 116 C92 120 112 116 114 100 C115 92 108 88 103 92 C100 95 104 99 106 101 C103 110 88 111 68 108 Z" fill="#0b0b0e" />
        <path d="M4 118 C-4 84 8 54 44 48 C80 54 92 84 84 118 Z" fill="#0b0b0e" />
        {/* rim light: warm from the lamp on the left, cool from the window */}
        <path d="M6 116 C-2 84 10 56 40 50" stroke="#d49a6a" strokeOpacity="0.55" strokeWidth="2" fill="none" />
        <path d="M82 116 C90 86 80 58 50 50" stroke="#8fa8c4" strokeOpacity="0.45" strokeWidth="1.6" fill="none" />
        <g className="cat-ear">
          <path d="M22 30 Q18 2 36 8 Q42 16 44 24 Z" fill="#0b0b0e" />
          <path d="M22 30 Q18 2 36 8" stroke="#d49a6a" strokeOpacity="0.5" strokeWidth="1.4" fill="none" />
        </g>
        <path d="M46 24 Q50 14 58 8 Q74 4 68 32 Z" fill="#0b0b0e" />
        <path d="M58 8 Q74 4 68 32" stroke="#8fa8c4" strokeOpacity="0.45" strokeWidth="1.2" fill="none" />
        <ellipse className="cat-head-tilt" cx="45" cy="38" rx="26" ry="22" fill="#0b0b0e" />
        <path d="M20 40 C22 28 32 18 45 17" stroke="#d49a6a" strokeOpacity="0.5" strokeWidth="1.6" fill="none" />
        {/* whisker tips catching the light */}
        <path d="M18 46 l-14 -2 M18 49 l-13 2" stroke="#d49a6a" strokeOpacity="0.45" strokeWidth="0.6" />
      </g>

      {/* lamp glow */}
      <circle cx="96" cy="356" r="170" fill="url(#lf-lamp)" className="lofi-flicker" />

      {/* desk */}
      <rect x="0" y="404" width={W} height={H - 404} fill="url(#lf-desk)" />
      <rect x="0" y="404" width={W} height="2.5" fill="#5a4231" opacity="0.7" />

      {/* lamp */}
      <g>
        <ellipse cx="78" cy="404" rx="30" ry="6" fill="#1d1612" />
        <path d="M74 402 L92 330 L120 316" stroke="#3a3330" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M100 300 L150 318 L134 344 L86 326 Z" fill="#2e2a2c" />
        <path d="M86 326 L134 344" stroke="#ffcf96" strokeWidth="2.5" opacity="0.85" />
        <path d="M88 330 L60 404 H190 L136 346 Z" fill="#ffcf96" opacity="0.06" className="lofi-flicker" />
      </g>

      {/* record player */}
      <g transform="translate(176 360)">
        <rect x="0" y="22" width="150" height="34" rx="5" fill="#2a211c" stroke="#3d302a" />
        <rect x="6" y="50" width="138" height="3" fill="#000" opacity="0.4" />
        <ellipse cx="62" cy="22" rx="60" ry="15" fill="url(#lf-vinylglow)" className="lofi-glow" />
        <g className={spinning ? "lofi-vinyl-spin" : "lofi-vinyl-idle"} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          <ellipse cx="62" cy="22" rx="50" ry="12" fill="#0a0a0c" stroke="#26262c" />
          <ellipse cx="62" cy="22" rx="38" ry="9" fill="none" stroke="#1a1a1f" />
          <ellipse cx="62" cy="22" rx="27" ry="6.5" fill="none" stroke="#1d1d22" />
          <ellipse cx="62" cy="22" rx="13" ry="3.3" fill="#d49a6a" />
          <path d="M28 18 q14 -5 30 -6" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" fill="none" />
        </g>
        <path d="M136 12 l-10 16 -30 2" stroke="#9a968f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <circle cx="136" cy="12" r="4" fill="#9a968f" />
      </g>

      {/* drifting music notes */}
      <g fill="#e2b088">
        {[
          { x: 236, d: 0 },
          { x: 262, d: 1.4 },
          { x: 214, d: 2.8 },
        ].map((n, i) => (
          <g key={i} className="lofi-note" style={{ animationDelay: `${n.d}s` }}>
            {i % 2 === 0 ? (
              <>
                <path d={`M${n.x + 4} 350 v-16 l9 -3 v15`} stroke="#e2b088" strokeWidth="1.4" fill="none" />
                <ellipse cx={n.x + 1.5} cy="350" rx="3.4" ry="2.5" />
                <ellipse cx={n.x + 10.5} cy="346" rx="3.4" ry="2.5" />
              </>
            ) : (
              <>
                <path d={`M${n.x + 3} 350 v-16 q6 3 6 8`} stroke="#9fb6cc" strokeWidth="1.4" fill="none" />
                <ellipse cx={n.x} cy="350" rx="3.4" ry="2.5" fill="#9fb6cc" />
              </>
            )}
          </g>
        ))}
      </g>

      {/* books */}
      <g transform="translate(486 356)">
        <rect x="0" y="34" width="96" height="14" rx="2" fill="#3a3046" />
        <rect x="6" y="20" width="84" height="14" rx="2" fill="#2b3442" />
        <rect x="2" y="6" width="90" height="14" rx="2" fill="#4a3324" />
        <path d="M2 13 h90 M6 27 h84 M0 41 h96" stroke="#000" strokeOpacity="0.25" />
      </g>

      {/* mug with steam */}
      <g transform="translate(400 368)">
        <path d="M0 6 h34 v26 a8 8 0 0 1 -8 8 h-18 a8 8 0 0 1 -8 -8 Z" fill="#c9b8a6" />
        <path d="M34 12 a8 8 0 0 1 0 16" stroke="#c9b8a6" strokeWidth="4" fill="none" />
        <ellipse cx="17" cy="6" rx="17" ry="3.2" fill="#6b4632" />
        <g stroke="#eae6df" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.35">
          <path className="lofi-steam" d="M10 0 c-5 -8 5 -12 0 -22" />
          <path className="lofi-steam" style={{ animationDelay: "1.2s" }} d="M20 0 c-5 -8 5 -12 0 -24" />
        </g>
      </g>

      {/* notebook & pen */}
      <g transform="translate(340 420) rotate(-6)">
        <rect width="70" height="44" rx="3" fill="#d8cfc2" opacity="0.85" />
        <path d="M8 12 h50 M8 20 h44 M8 28 h48" stroke="#8c8277" strokeWidth="0.8" opacity="0.7" />
        <path d="M76 6 l-30 34" stroke="#d49a6a" strokeWidth="2.4" strokeLinecap="round" />
      </g>

      <rect width={W} height={H} fill="url(#lf-vignette)" pointerEvents="none" />
    </svg>
  );
}
