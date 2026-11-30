"use client";

/**
 * Hero scene in the late-night lo-fi "cat jazz" style: an arched window on a
 * rainy city full of warm bokeh, a wooden counter, a chubby cat reaching for a
 * mug, a little plant, and a record player whose open lid glows amber while
 * notes drift up. Original artwork drawn in SVG; ambient motion is CSS.
 */
import { seeded } from "@/lib/media";
import { LofiCatSitting } from "./LofiCat";

const W = 560;
const H = 680;
const ARCH = "M128 424 V250 A162 162 0 0 1 452 250 V424 Z";

export function LofiScene({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  const rnd = seeded(7);
  const drops = Array.from({ length: 54 }, (_, i) => ({ x: 132 + rnd() * 316, len: 14 + rnd() * 22, delay: -(rnd() * 1.6), dur: 0.8 + rnd() * 0.7, o: 0.2 + rnd() * 0.35, k: i }));
  const dots = Array.from({ length: 70 }, () => ({ x: 132 + rnd() * 316, y: 96 + rnd() * 320, r: 0.6 + rnd() * 1.3, o: 0.25 + rnd() * 0.55 }));
  const bokeh = Array.from({ length: 22 }, (_, i) => ({ x: 132 + rnd() * 316, y: 240 + rnd() * 170, r: 7 + rnd() * 16, o: 0.35 + rnd() * 0.45, k: i }));
  const wins = Array.from({ length: 34 }, () => ({ x: 150 + rnd() * 280, y: 150 + rnd() * 200, w: 7 + rnd() * 5, h: 8 + rnd() * 5 }));

  return (
    <div className={`relative ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="A fluffy cat on a wooden counter by an arched window on a rainy night, next to a mug and a glowing record player">
        <defs>
          <radialGradient id="ls-wall" cx="0.5" cy="0.45" r="0.75">
            <stop offset="0" stopColor="#221d1f" />
            <stop offset="1" stopColor="#100e10" />
          </radialGradient>
          <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2c3342" />
            <stop offset="0.6" stopColor="#3a3d4a" />
            <stop offset="1" stopColor="#4c4144" />
          </linearGradient>
          <linearGradient id="ls-wood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#5d4130" />
            <stop offset="1" stopColor="#3b2a20" />
          </linearGradient>
          <linearGradient id="ls-cab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a21" />
            <stop offset="1" stopColor="#1d1512" />
          </linearGradient>
          <linearGradient id="ls-lid" x1="0" y1="1" x2="0.4" y2="0">
            <stop offset="0" stopColor="#ffb766" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd9a8" stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id="ls-warm" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffb766" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffb766" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ls-shimmer" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0.38" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff1dc" stopOpacity="0.16" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="ls-cushion" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9745c" />
            <stop offset="1" stopColor="#7a4636" />
          </linearGradient>
          <filter id="ls-blur3"><feGaussianBlur stdDeviation="3" /></filter>
          <filter id="ls-blur6"><feGaussianBlur stdDeviation="6" /></filter>
          <filter id="ls-blur12"><feGaussianBlur stdDeviation="14" /></filter>
          <clipPath id="ls-glass"><path d={ARCH} /></clipPath>
        </defs>

        <rect width={W} height={H} fill="url(#ls-wall)" />

        {/* rainy city through the glass */}
        <g clipPath="url(#ls-glass)">
          <rect x="120" y="80" width="340" height="350" fill="url(#ls-sky)" />
          <g filter="url(#ls-blur3)" fill="#262b37">
            <rect x="150" y="190" width="70" height="240" />
            <rect x="236" y="250" width="44" height="180" />
            <rect x="300" y="160" width="58" height="270" />
            <rect x="372" y="210" width="74" height="220" />
          </g>
          <g filter="url(#ls-blur3)" fill="#ffb96e">
            {wins.map((w, i) => (
              <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} opacity={0.35 + (i % 4) * 0.12} />
            ))}
          </g>
          <g filter="url(#ls-blur6)">
            {bokeh.map((b) => (
              <circle key={b.k} cx={b.x} cy={b.y} r={b.r} fill={b.k % 6 === 0 ? "#f4d6a8" : "#ffb25e"} opacity={b.o} className="lofi-twinkle" style={{ animationDelay: `${b.k * 0.45}s` }} />
            ))}
          </g>
          {dots.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#e8eef6" opacity={d.o} />
          ))}
          <g stroke="#dfe7f2" strokeLinecap="round">
            {drops.map((d) => (
              <path key={d.k} d={`M${d.x} 60 l0 ${d.len}`} strokeWidth={d.k % 4 === 0 ? 1.3 : 0.8} opacity={d.o} className="lofi-drop-straight" style={{ animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }} />
            ))}
          </g>
          <rect x="-200" y="80" width="340" height="350" fill="url(#ls-shimmer)" className="lofi-shimmer" />
        </g>

        {/* arched wooden frame */}
        <path d="M110 432 V250 A180 180 0 0 1 470 250 V432" fill="none" stroke="#3d2b21" strokeWidth="22" />
        <path d="M99 432 V250 A191 191 0 0 1 481 250 V432" fill="none" stroke="#1b1311" strokeWidth="2" />
        <path d={ARCH} fill="none" stroke="#1b1311" strokeWidth="2.4" />
        <rect x="286" y="88" width="9" height="336" fill="#3d2b21" stroke="#1b1311" strokeWidth="1.6" />
        <path d="M122 260 A168 168 0 0 1 200 108" stroke="#ffc98a" strokeOpacity="0.18" strokeWidth="3" fill="none" />

        {/* plant on the sill */}
        <g transform="translate(372 384)">
          <path d="M-14 16 h28 l-4 26 h-20 Z" fill="#7a4b33" stroke="#1b1311" strokeWidth="1.6" />
          <g fill="#6e8a5c" stroke="#1b1311" strokeWidth="1.2">
            <path d="M0 16 C-4 4 -14 -2 -18 -8 C-8 -8 -2 0 0 16 Z" />
            <path d="M0 16 C4 2 12 -6 18 -10 C16 0 8 8 0 16 Z" />
            <path d="M0 16 C-2 2 0 -10 4 -16 C8 -6 4 6 0 16 Z" />
          </g>
        </g>

        {/* warm spill from the record player */}
        <ellipse cx="440" cy="430" rx="190" ry="120" fill="url(#ls-warm)" filter="url(#ls-blur12)" className="lofi-glow" />

        {/* counter */}
        <path d="M40 432 H528 L540 458 H28 Z" fill="url(#ls-wood)" stroke="#1b1311" strokeWidth="2" strokeLinejoin="round" />
        <path d="M44 436 H524" stroke="#8a634a" strokeOpacity="0.55" strokeWidth="1.5" />
        <rect x="46" y="458" width="476" height={H - 458} fill="url(#ls-cab)" stroke="#1b1311" strokeWidth="2" />
        <g stroke="#120d0b" strokeWidth="1.6" opacity="0.8">
          {[108, 176, 244, 312, 380, 448].map((x) => (
            <path key={x} d={`M${x} 460 V${H}`} />
          ))}
        </g>
        <g stroke="#4a3528" strokeWidth="1.2" fill="none" opacity="0.6">
          <path d="M70 520 C80 560 66 600 76 650 M140 500 C150 540 132 590 146 660 M206 540 q12 30 0 60 q-10 30 4 60 M276 492 C288 540 270 590 282 670 M344 520 q-10 40 4 80 M410 500 C424 552 404 600 420 660 M480 530 q12 40 0 80" />
          <ellipse cx="214" cy="600" rx="6" ry="12" />
          <ellipse cx="420" cy="560" rx="5" ry="10" />
        </g>

        {/* a small cosy cushion for her to sit on */}
        <g>
          <ellipse cx="160" cy="440" rx="104" ry="9" fill="#000" opacity="0.35" />
          <path d="M66 424 C64 412 80 406 100 406 H222 C242 406 256 412 254 424 C252 438 238 442 220 442 H100 C80 442 68 438 66 424 Z" fill="url(#ls-cushion)" stroke="#1b1311" strokeWidth="2" />
          <path d="M84 414 C120 409 200 409 236 414" stroke="#f2c9a6" strokeOpacity="0.35" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M76 424 H244" stroke="#3a2420" strokeOpacity="0.5" strokeDasharray="3 4" />
          <circle cx="160" cy="423" r="2.6" fill="#4a2c26" />
          <circle cx="118" cy="423" r="2.2" fill="#4a2c26" opacity="0.8" />
          <circle cx="202" cy="423" r="2.2" fill="#4a2c26" opacity="0.8" />
        </g>

        {/* mug of chai with steam */}
        <g transform="translate(298 392)">
          <path d="M0 6 h40 v30 a10 10 0 0 1 -10 10 h-20 a10 10 0 0 1 -10 -10 Z" fill="#e9dccb" stroke="#1b1311" strokeWidth="1.8" />
          <path d="M40 14 a9 9 0 0 1 0 18" stroke="#e9dccb" strokeWidth="5" fill="none" />
          <path d="M40 14 a9 9 0 0 1 0 18" stroke="#1b1311" strokeWidth="1.2" fill="none" />
          <ellipse cx="20" cy="6" rx="20" ry="4" fill="#9a5e3a" stroke="#1b1311" strokeWidth="1.4" />
          <path d="M6 20 h28" stroke="#d49a6a" strokeWidth="3" opacity="0.6" />
          <g stroke="#f3ece2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.4">
            <path className="lofi-steam" d="M12 -2 c-6 -9 6 -14 0 -26" />
            <path className="lofi-steam" style={{ animationDelay: "1.3s" }} d="M26 -2 c-6 -9 6 -14 0 -28" />
          </g>
        </g>

        {/* record player with an open, glowing lid */}
        <g>
          <path d="M378 424 L400 318 L548 324 L536 426 Z" fill="url(#ls-lid)" stroke="#ffcf96" strokeOpacity="0.45" strokeWidth="1.6" className="lofi-glow" />
          <path d="M392 360 L404 332 M520 366 L530 336" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />
          <path d="M362 428 H548 L552 470 H356 Z" fill="#4a3529" stroke="#1b1311" strokeWidth="2" strokeLinejoin="round" />
          <path d="M356 470 H552 V480 H356 Z" fill="#2c2019" stroke="#1b1311" strokeWidth="1.6" />
          <circle cx="508" cy="458" r="4.5" fill="#2b211b" stroke="#1b1311" />
          <circle cx="528" cy="458" r="4.5" fill="#2b211b" stroke="#1b1311" />
          <g className={spinning ? "lofi-vinyl-spin" : ""}>
            <ellipse cx="446" cy="440" rx="66" ry="13" fill="#141012" stroke="#1b1311" strokeWidth="1.4" />
            <ellipse cx="446" cy="440" rx="50" ry="9.5" fill="none" stroke="#2a2326" />
            <ellipse cx="446" cy="440" rx="36" ry="7" fill="none" stroke="#2a2326" />
            <ellipse cx="446" cy="440" rx="18" ry="3.8" fill="#e8a965" />
            <path d="M398 436 q20 -6 44 -7" stroke="#fff" strokeOpacity="0.18" strokeWidth="1.6" fill="none" />
          </g>
          <path d="M534 432 l-16 10 -40 2" stroke="#c9bfb2" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <circle cx="534" cy="432" r="5" fill="#9a8f84" stroke="#1b1311" />
        </g>

        {/* drifting notes */}
        <g fill="#f2cf9f">
          {[
            { x: 470, y: 300, d: 0 },
            { x: 500, y: 250, d: 1.6 },
            { x: 440, y: 270, d: 3.1 },
            { x: 520, y: 330, d: 4.4 },
          ].map((n, i) => (
            <g key={i} className="lofi-note" style={{ animationDelay: `${n.d}s` }}>
              {i % 2 === 0 ? (
                <>
                  <path d={`M${n.x + 4} ${n.y} v-16 l10 -3 v15`} stroke="#f2cf9f" strokeWidth="1.6" fill="none" />
                  <ellipse cx={n.x + 1.5} cy={n.y} rx="3.8" ry="2.8" />
                  <ellipse cx={n.x + 11.5} cy={n.y - 4} rx="3.8" ry="2.8" />
                </>
              ) : (
                <>
                  <path d={`M${n.x + 3} ${n.y} v-18 q7 4 7 10`} stroke="#f2cf9f" strokeWidth="1.6" fill="none" />
                  <ellipse cx={n.x} cy={n.y} rx="3.8" ry="2.8" />
                </>
              )}
            </g>
          ))}
        </g>

        {/* soft vignette */}
        <radialGradient id="ls-vig" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.62" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </radialGradient>
        <rect width={W} height={H} fill="url(#ls-vig)" pointerEvents="none" />
      </svg>

      {/* the cat, sitting on the counter, reaching toward the mug */}
      <LofiCatSitting coat="snow" className="pointer-events-none absolute top-[23%] left-[8%] w-[48%]" glow />
    </div>
  );
}
