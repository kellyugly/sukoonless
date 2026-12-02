"use client";

/**
 * The Sukoonless cats, drawn in code in a soft sticker style: round faces, big glossy eyes,
 * pink toe beans and gentle shading. Two coats:
 *  - "snow": the house cat. All white, pale-blue eyes, pink nose and paws.
 *  - "calico": white with ginger, grey and black patches and a little "M" on her forehead.
 * Every pose shares one head, so the two cats always look like themselves.
 */
import { useId } from "react";

export type ChibiCoat = "snow" | "calico";
export type ChibiPose = "sit" | "loaf" | "walk" | "drink" | "play" | "pounce";

interface Palette {
  fur: string;
  shade: string;
  deep: string;
  line: string;
  ear: string;
  bean: string;
  nose: string;
  irisTop: string;
  irisBottom: string;
  blush: string;
}

const PAL: Record<ChibiCoat, Palette> = {
  snow: {
    fur: "#ffffff",
    shade: "#e6e3ef",
    deep: "#cfcbdc",
    line: "#4b414a",
    ear: "#f5b4c1",
    bean: "#f3a1b2",
    nose: "#f293a6",
    irisTop: "#5a92d8",
    irisBottom: "#bfe1ff",
    blush: "#f7a8b8",
  },
  calico: {
    fur: "#fffdf8",
    shade: "#ece6dc",
    deep: "#d6cdbf",
    line: "#4a3d39",
    ear: "#f3b0ba",
    bean: "#ef9eae",
    nose: "#ec8f9f",
    irisTop: "#6f9a3f",
    irisBottom: "#e6ea9a",
    blush: "#f4a3b2",
  },
};

const ORANGE = "#f0a65d";
const ORANGE_D = "#d98838";
const BLACK = "#3a3236";
const GREY = "#a19fa8";

/* ------------------------------------------------------------------ head */

const HEAD =
  "M-50 6 C-52 -28 -28 -45 0 -45 C28 -45 52 -28 50 6 C49 20 44 30 36 36 C26 43 13 46 0 46 C-13 46 -26 43 -36 36 C-44 30 -49 20 -50 6 Z";
const EAR_L = "M-46 -14 C-52 -42 -48 -64 -38 -74 C-26 -68 -12 -56 -4 -42 Z";
const EAR_L_IN = "M-40 -22 C-44 -42 -41 -57 -36 -63 C-28 -57 -19 -49 -14 -40 Z";
const EAR_R = "M4 -42 C12 -56 26 -68 38 -74 C48 -64 52 -42 46 -14 Z";
const EAR_R_IN = "M14 -40 C19 -49 28 -57 36 -63 C41 -57 44 -42 40 -22 Z";

function Eye({ x, y, r, id, closed, pal, wink }: { x: number; y: number; r: number; id: string; closed?: boolean; pal: Palette; wink?: boolean }) {
  if (closed || wink) {
    return <path d={`M${x - r} ${y} Q${x} ${y + r * 0.85} ${x + r} ${y}`} stroke={pal.line} strokeWidth="2.6" fill="none" strokeLinecap="round" />;
  }
  const ry = r * 1.12;
  return (
    <g className="cat-blink">
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill={`url(#${id}-iris)`} />
      <ellipse cx={x} cy={y + ry * 0.05} rx={r * 0.56} ry={ry * 0.66} fill="#1d1a22" />
      <ellipse cx={x} cy={y + ry * 0.5} rx={r * 0.62} ry={ry * 0.28} fill="#ffffff" opacity="0.18" />
      <circle cx={x + r * 0.34} cy={y - ry * 0.38} r={r * 0.36} fill="#fff" />
      <circle cx={x - r * 0.36} cy={y + ry * 0.34} r={r * 0.15} fill="#fff" opacity="0.9" />
      <circle cx={x + r * 0.08} cy={y + ry * 0.48} r={r * 0.08} fill="#fff" opacity="0.7" />
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill="none" stroke={pal.line} strokeWidth="1.6" />
      {/* upper lash line */}
      <path d={`M${x - r * 1.04} ${y - ry * 0.36} Q${x} ${y - ry * 1.22} ${x + r * 1.04} ${y - ry * 0.36}`} stroke={pal.line} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

function Head({
  id,
  pal,
  coat,
  closed,
  tongue,
  wink,
  transform,
}: {
  id: string;
  pal: Palette;
  coat: ChibiCoat;
  closed?: boolean;
  tongue?: boolean;
  wink?: boolean;
  transform?: string;
}) {
  return (
    <g transform={transform}>
      <g className="cat-ear">
        <path d={EAR_L} fill={coat === "calico" ? BLACK : pal.fur} stroke={pal.line} strokeWidth="2.6" strokeLinejoin="round" />
        <path d={EAR_L_IN} fill={pal.ear} opacity={coat === "calico" ? 0.75 : 1} />
      </g>
      <path d={EAR_R} fill={coat === "calico" ? ORANGE : pal.fur} stroke={pal.line} strokeWidth="2.6" strokeLinejoin="round" />
      <path d={EAR_R_IN} fill={pal.ear} />
      {/* face */}
      <path d={HEAD} fill={`url(#${id}-head)`} stroke={pal.line} strokeWidth="2.8" strokeLinejoin="round" />
      {/* cheek fluff */}
      <path d="M-49 12 l-4 3 l5 2" fill="none" stroke={pal.line} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M49 12 l4 3 l-5 2" fill="none" stroke={pal.line} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      {coat === "calico" && (
        <g clipPath={`url(#${id}-headclip)`}>
          <path d="M-60 -50 C-40 -52 -16 -46 -8 -30 C-2 -16 -18 -6 -34 -8 C-48 -10 -58 -2 -64 6 Z" fill={BLACK} />
          <path d="M8 -50 C24 -50 48 -40 60 -22 L60 -2 C48 -6 34 -6 24 -14 C14 -22 8 -34 8 -50 Z" fill={ORANGE} />
          <path d="M28 -14 C36 -8 48 -6 60 -2 L60 4 C46 2 34 -2 26 -10 Z" fill={ORANGE_D} opacity="0.5" />
          {/* the little M on her forehead */}
          <path d="M-12 -24 L-8 -36 L-2 -28 L4 -36 L8 -24" fill="none" stroke="#6d4a2a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" opacity="0.8" />
        </g>
      )}
      {/* soft shading under the chin */}
      <path d="M-34 34 C-20 44 20 44 34 34 C24 40 12 43 0 43 C-12 43 -24 40 -34 34 Z" fill={pal.shade} opacity="0.9" />
      {/* eyes, looking a little to the right */}
      <Eye x={-14} y={5} r={11.5} id={id} closed={closed} pal={pal} wink={wink} />
      <Eye x={22} y={5} r={12.5} id={id} closed={closed} pal={pal} />
      {/* blush */}
      <ellipse cx={-32} cy={18} rx={8.5} ry={4.5} fill={pal.blush} opacity="0.55" filter={`url(#${id}-soft)`} />
      <ellipse cx={40} cy={18} rx={8} ry={4.5} fill={pal.blush} opacity="0.55" filter={`url(#${id}-soft)`} />
      {/* nose and mouth */}
      <path d="M2 15.5 q4 -2.2 8 0 q-0.9 3.4 -4 4.8 q-3.1 -1.4 -4 -4.8 Z" fill={pal.nose} stroke={pal.line} strokeWidth="1" strokeLinejoin="round" />
      <path d="M6 20.5 q-2.4 4.2 -6.4 2.6 M6 20.5 q2.4 4.2 6.4 2.6" stroke={pal.line} strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {tongue && <path d="M3.6 24 q2.4 6 4.8 0 Z" fill={pal.nose} stroke={pal.line} strokeWidth="0.9" />}
      {/* whiskers */}
      <g stroke={pal.line} strokeWidth="1" opacity="0.55" strokeLinecap="round">
        <path d="M-42 12 L-62 9 M-42 17 L-60 20" />
        <path d="M50 12 L68 9 M50 17 L66 20" />
      </g>
    </g>
  );
}

/* --------------------------------------------------------------- pieces */

function Defs({ id, pal, coat }: { id: string; pal: Palette; coat: ChibiCoat }) {
  return (
    <defs>
      <radialGradient id={`${id}-head`} cx="0.42" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.62" stopColor={pal.fur} />
        <stop offset="1" stopColor={pal.shade} />
      </radialGradient>
      <radialGradient id={`${id}-body`} cx="0.45" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.55" stopColor={pal.fur} />
        <stop offset="1" stopColor={pal.deep} />
      </radialGradient>
      <linearGradient id={`${id}-iris`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={pal.irisTop} />
        <stop offset="1" stopColor={pal.irisBottom} />
      </linearGradient>
      <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2" />
      </filter>
      <clipPath id={`${id}-headclip`}>
        <path d={HEAD} />
      </clipPath>
      {coat === "calico" && (
        <pattern id={`${id}-tail`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <rect width="12" height="12" fill={GREY} />
          <rect width="4" height="12" fill="#7d7b86" />
        </pattern>
      )}
    </defs>
  );
}

/** A rounded leg ending in a paw with a pink bean underneath. */
function Leg({ x, top, bottom, w = 18, pal, far, className, origin }: { x: number; top: number; bottom: number; w?: number; pal: Palette; far?: boolean; className?: string; origin?: string }) {
  const r = w / 2;
  return (
    <g className={className} style={origin ? { transformOrigin: origin, transformBox: "view-box" } : undefined}>
      <path
        d={`M${x - r} ${top} L${x - r} ${bottom - r} Q${x - r} ${bottom} ${x - r + 4} ${bottom} L${x + r - 4} ${bottom} Q${x + r} ${bottom} ${x + r} ${bottom - r} L${x + r} ${top} Z`}
        fill={far ? pal.shade : pal.fur}
        stroke={pal.line}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <ellipse cx={x} cy={bottom - 2.5} rx={r - 3} ry={2.4} fill={pal.bean} opacity={far ? 0.6 : 0.95} />
      <path d={`M${x - 3} ${bottom - 6} v3 M${x + 3} ${bottom - 6} v3`} stroke={pal.line} strokeWidth="1.1" strokeLinecap="round" opacity="0.6" />
    </g>
  );
}

/** Front view paws with toe beans. */
function FrontPaw({ x, y, pal }: { x: number; y: number; pal: Palette }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={12} ry={8.5} fill={pal.fur} stroke={pal.line} strokeWidth="2.4" />
      <path d={`M${x - 4} ${y - 5} v4 M${x + 4} ${y - 5} v4`} stroke={pal.line} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      <ellipse cx={x} cy={y + 4.5} rx={4.5} ry={2.2} fill={pal.bean} />
    </g>
  );
}

function Tail({ d, pal, coat, id, className, origin, width = 15 }: { d: string; pal: Palette; coat: ChibiCoat; id: string; className?: string; origin?: string; width?: number }) {
  return (
    <g className={className} style={origin ? { transformOrigin: origin, transformBox: "view-box" } : undefined}>
      <path d={d} stroke={pal.line} strokeWidth={width + 5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={coat === "calico" ? `url(#${id}-tail)` : pal.fur} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Calico patches for a side-on body, clipped to it. */
function BodyPatches({ id, clip, dy = 0 }: { id: string; clip: string; dy?: number }) {
  return (
    <g clipPath={`url(#${id}-${clip})`}>
      <g transform={`translate(0 ${dy})`}>
      <path d="M70 90 C96 84 128 88 142 100 C150 108 140 122 120 124 C98 126 76 118 66 108 Z" fill={ORANGE} />
      <path d="M100 104 C116 108 132 110 142 104" stroke={ORANGE_D} strokeWidth="4" fill="none" opacity="0.4" strokeLinecap="round" />
      <path d="M30 112 C40 98 58 96 66 108 C72 120 64 136 48 138 C36 140 26 128 30 112 Z" fill={BLACK} />
      <path d="M118 140 C128 134 144 138 146 150 C148 160 134 166 124 160 C116 156 112 146 118 140 Z" fill={GREY} />
      </g>
    </g>
  );
}

/* ------------------------------------------------------------------ cat */

/** Sitting body: broad shoulders under the head, a round haunch on the near side, flat on the ground. */
const SIT_BODY =
  "M100 112 C80 118 64 134 58 154 C48 166 46 186 56 196 C60 200 68 201 78 201 L166 201 C176 201 182 196 182 184 C182 156 174 128 158 114 C140 104 116 104 100 112 Z";

export function ChibiCat({
  coat = "snow",
  pose = "sit",
  className = "",
  glow = false,
  title,
}: {
  coat?: ChibiCoat;
  pose?: ChibiPose;
  className?: string;
  glow?: boolean;
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
  const pal = PAL[coat];
  const shadow = <ellipse cx="120" cy="201" rx="86" ry="7" fill="#000" opacity="0.28" />;
  const head = (t: string, extra: { closed?: boolean; tongue?: boolean; wink?: boolean } = {}) => <Head id={id} pal={pal} coat={coat} transform={t} {...extra} />;

  let art: React.ReactNode;

  if (pose === "sit") {
    // Sitting like a real cat, three-quarter view: a round haunch on the near side, a broad chest,
    // two sturdy front legs straight down to the paws, tail wrapped round in front.
    art = (
      <>
        {shadow}
        <path d={SIT_BODY} fill={`url(#${id}-body)`} stroke={pal.line} strokeWidth="2.8" strokeLinejoin="round" />
        {coat === "calico" && (
          <g clipPath={`url(#${id}-sitclip)`}>
            <path d="M48 150 C56 126 84 118 98 132 C110 146 100 170 80 178 C62 184 44 172 48 150 Z" fill={ORANGE} />
            <path d="M152 120 C166 124 180 146 178 170 C166 172 154 162 150 146 Z" fill={BLACK} />
            <path d="M66 186 C76 180 90 184 92 196 L64 198 Z" fill={GREY} />
          </g>
        )}
        {/* shade on the far side and under the chest */}
        <path d="M62 176 C58 160 64 144 74 134" stroke={pal.shade} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d="M168 132 C176 150 178 176 172 194" stroke={pal.shade} strokeWidth="8" fill="none" strokeLinecap="round" opacity="0.7" />
        {/* the round haunch */}
        <path d="M58 172 C60 150 80 142 96 150 C108 158 110 178 104 196" stroke={pal.line} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.8" />
        {/* soft chest fluff */}
        <ellipse cx="136" cy="140" rx="24" ry="20" fill="#ffffff" opacity="0.85" />
        {/* two front legs */}
        <path d="M112 162 C111 176 111 186 112 194" stroke={pal.line} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />
        <path d="M136 168 C136 180 136 188 136 194" stroke={pal.line} strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.55" />
        <path d="M160 162 C161 176 161 186 160 194" stroke={pal.line} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.75" />
        <path d="M117 160 C116 174 116 186 117 194" stroke={pal.shade} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.6" />
        <Tail d="M60 182 C42 190 52 200 88 199 C116 198 142 198 170 196" pal={pal} coat={coat} id={id} className="cat-tail-sway" origin="60px 186px" />
        <FrontPaw x={124} y={197} pal={pal} />
        <FrontPaw x={149} y={197} pal={pal} />
        {head("translate(132 76)")}
      </>
    );
  } else if (pose === "loaf") {
    // Curled up asleep.
    const body = "M34 170 C30 132 74 112 124 114 C174 116 206 138 204 168 C202 194 168 200 120 200 C72 200 38 196 34 170 Z";
    art = (
      <>
        {shadow}
        <path d={body} fill={`url(#${id}-body)`} stroke={pal.line} strokeWidth="2.8" strokeLinejoin="round" />
        {coat === "calico" && (
          <g clipPath={`url(#${id}-loafclip)`}>
            <path d="M60 116 C90 108 130 110 150 124 C160 134 146 146 118 146 C88 146 62 138 56 128 Z" fill={ORANGE} />
            <path d="M28 150 C36 132 58 132 66 146 C72 160 60 176 44 176 C32 176 26 164 28 150 Z" fill={BLACK} />
          </g>
        )}
        <path d="M60 150 C80 136 110 138 124 156" stroke={pal.line} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />
        <g className="cat-breathe" style={{ transformOrigin: "120px 200px", transformBox: "view-box" }}>
          <Tail d="M40 178 C52 204 120 206 170 198" pal={pal} coat={coat} id={id} width={14} />
          <ellipse cx="150" cy="192" rx="13" ry="8" fill={pal.fur} stroke={pal.line} strokeWidth="2.2" />
          <ellipse cx="172" cy="193" rx="12" ry="7.5" fill={pal.fur} stroke={pal.line} strokeWidth="2.2" />
          {head("translate(160 150) scale(0.86) rotate(-6)", { closed: true })}
        </g>
      </>
    );
  } else {
    // Side-on poses: walk, drink, play, pounce.
    const crouch = pose !== "walk";
    const body = crouch
      ? "M40 150 C40 126 70 116 110 118 C150 120 176 132 176 152 C176 174 150 182 110 182 C70 182 40 174 40 150 Z"
      : "M38 124 C38 100 70 92 110 94 C150 96 172 106 174 128 C176 154 150 164 110 164 C70 164 38 152 38 124 Z";
    const legTop = crouch ? 166 : 166;
    const lift = pose === "walk" ? "translate(0 18)" : undefined;
    const walkLeg = pose === "walk";
    const tilt = pose === "pounce" ? "rotate(6 176 196)" : undefined;
    art = (
      <>
        {shadow}
        {pose === "drink" && (
          <g>
            <path d="M190 184 L232 184 L226 200 L196 200 Z" fill="#efe4d6" stroke={pal.line} strokeWidth="2.4" strokeLinejoin="round" />
            <ellipse cx="211" cy="184" rx="21" ry="5" fill="#9cc7e6" stroke={pal.line} strokeWidth="2" />
            <ellipse cx="206" cy="183" rx="6" ry="1.5" fill="#fff" opacity="0.7" className="cat-ripple" />
          </g>
        )}
        {pose === "play" && (
          <g className="cat-ball" style={{ transformOrigin: "214px 186px", transformBox: "view-box" }}>
            <circle cx="214" cy="186" r="14" fill="#e3909c" stroke={pal.line} strokeWidth="2.4" />
            <path d="M202 180 C210 186 218 186 226 178 M204 192 C212 186 220 188 226 194 M210 173 C214 182 214 192 210 199" stroke="#b9606f" strokeWidth="1.6" fill="none" />
            <path d="M228 190 C236 194 238 200 232 202" stroke="#e3909c" strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        )}
        <g transform={tilt}>
          <g transform={lift}>
          <Tail
            d={pose === "pounce" ? "M44 136 C24 120 20 92 34 74" : crouch ? "M44 150 C18 150 10 132 20 112" : "M42 118 C20 108 16 80 30 62"}
            pal={pal}
            coat={coat}
            id={id}
            className={pose === "pounce" ? "cat-tail-wiggle" : "cat-tail-sway"}
            origin={crouch ? "44px 150px" : "42px 118px"}
          />
          </g>
          {/* far legs */}
          {walkLeg ? (
            <>
              <Leg x={86} top={legTop} bottom={199} w={21} pal={pal} far className="cat-step-b" origin={`86px ${legTop}px`} />
              <Leg x={156} top={legTop} bottom={199} w={21} pal={pal} far className="cat-step-a" origin={`156px ${legTop}px`} />
            </>
          ) : (
            <ellipse cx="78" cy="186" rx="22" ry="13" fill={pal.shade} stroke={pal.line} strokeWidth="2.2" />
          )}
          <g transform={lift}>
          <path d={body} fill={`url(#${id}-body)`} stroke={pal.line} strokeWidth="2.8" strokeLinejoin="round" />
          {coat === "calico" && <BodyPatches id={id} clip={crouch ? "crouchclip" : "walkclip"} dy={crouch ? 24 : 0} />}
          <path d={crouch ? "M60 170 C90 182 140 182 166 168" : "M58 150 C90 164 140 164 166 146"} stroke={pal.shade} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.7" />
          </g>
          {/* near legs */}
          {walkLeg ? (
            <>
              <Leg x={64} top={legTop} bottom={200} w={22} pal={pal} className="cat-step-a" origin={`64px ${legTop}px`} />
              <Leg x={138} top={legTop} bottom={200} w={22} pal={pal} className="cat-step-b" origin={`138px ${legTop}px`} />
            </>
          ) : (
            <>
              <ellipse cx="62" cy="182" rx="26" ry="16" fill={pal.fur} stroke={pal.line} strokeWidth="2.4" />
              <ellipse cx="50" cy="196" rx="13" ry="5.5" fill={pal.fur} stroke={pal.line} strokeWidth="2.2" />
              <ellipse cx="50" cy="199" rx="5" ry="1.8" fill={pal.bean} />
              {pose === "play" ? (
                <g className="cat-bat" style={{ transformOrigin: "176px 168px", transformBox: "view-box" }}>
                  <path d="M168 164 C182 156 196 160 198 170 C200 180 186 182 176 176 Z" fill={pal.fur} stroke={pal.line} strokeWidth="2.4" strokeLinejoin="round" />
                  <ellipse cx="192" cy="174" rx="4" ry="2.4" fill={pal.bean} />
                </g>
              ) : (
                <ellipse cx="174" cy="194" rx="14" ry="6.5" fill={pal.fur} stroke={pal.line} strokeWidth="2.2" />
              )}
              <ellipse cx="154" cy="195" rx="14" ry="6.5" fill={pal.fur} stroke={pal.line} strokeWidth="2.2" />
              <ellipse cx="156" cy="198" rx="5" ry="1.8" fill={pal.bean} />
            </>
          )}
          {pose === "drink"
            ? head("translate(178 142) rotate(22) scale(0.92)", { closed: true, tongue: true })
            : pose === "walk"
              ? head("translate(176 100) scale(0.94)")
              : head(`translate(176 ${pose === "pounce" ? 118 : 110}) scale(0.94)`, pose === "play" ? { wink: false } : {})}
        </g>
      </>
    );
  }

  const clips = (
    <defs>
      <clipPath id={`${id}-sitclip`}>
        <path d={SIT_BODY} />
      </clipPath>
      <clipPath id={`${id}-loafclip`}>
        <path d="M34 170 C30 132 74 112 124 114 C174 116 206 138 204 168 C202 194 168 200 120 200 C72 200 38 196 34 170 Z" />
      </clipPath>
      <clipPath id={`${id}-walkclip`}>
        <path d="M38 124 C38 100 70 92 110 94 C150 96 172 106 174 128 C176 154 150 164 110 164 C70 164 38 152 38 124 Z" />
      </clipPath>
      <clipPath id={`${id}-crouchclip`}>
        <path d="M40 150 C40 126 70 116 110 118 C150 120 176 132 176 152 C176 174 150 182 110 182 C70 182 40 174 40 150 Z" transform="translate(0 0)" />
      </clipPath>
    </defs>
  );

  return (
    <svg viewBox="0 0 250 210" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Defs id={id} pal={pal} coat={coat} />
      {clips}
      {glow && (
        <>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffc98a" stopOpacity="0.22" />
            <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
          </radialGradient>
          <ellipse cx="118" cy="120" rx="110" ry="96" fill={`url(#${id}-glow)`} />
        </>
      )}
      {art}
    </svg>
  );
}

/** Just the round face, for the logo and small places. */
export function ChibiFace({ coat = "snow", className = "" }: { coat?: ChibiCoat; className?: string }) {
  const id = useId().replace(/:/g, "");
  const pal = PAL[coat];
  return (
    <svg viewBox="-66 -80 132 132" className={className} aria-hidden>
      <Defs id={id} pal={pal} coat={coat} />
      <Head id={id} pal={pal} coat={coat} />
    </svg>
  );
}

/* -------------------------------------------------------- the walk cycle */

const WALK_BODY = "M38 124 C38 100 70 92 110 94 C150 96 172 106 174 128 C176 154 150 164 110 164 C70 164 38 152 38 124 Z";
const GROUND = 195; // where the ankle sits when a paw is planted
const L1 = 21; // upper leg
const L2 = 20; // lower leg
export const WALK = { stride: 40, duty: 0.62 };

/** Where one paw is, relative to its hip, at gait phase p (0..1). Stance: planted, sliding back. Swing: lifted, reaching forward. */
function footAt(p: number, k: number, lift: number) {
  const half = (WALK.stride * k) / 2;
  const q = ((p % 1) + 1) % 1;
  if (q < WALK.duty) return { x: half - 2 * half * (q / WALK.duty), y: 0 };
  const t = (q - WALK.duty) / (1 - WALK.duty);
  const e = t * t * (3 - 2 * t);
  return { x: -half + 2 * half * e, y: -lift * k * Math.sin(Math.PI * t) };
}

/** Two-bone leg: the joint always bends backwards (elbow and hock), as a cat's legs do. */
function leg(hx: number, hy: number, fx: number, fy: number) {
  const dx = fx - hx;
  const dy = fy - hy;
  const d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5);
  const base = Math.atan2(dy, dx);
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const jx = hx + L1 * Math.cos(base + a);
  const jy = hy + L1 * Math.sin(base + a);
  return { jx, jy };
}

interface LegPose {
  hx: number;
  hy: number;
  jx: number;
  jy: number;
  fx: number;
  fy: number;
  up: boolean;
}

function legPose(hx: number, hy: number, p: number, k: number, lift: number): LegPose {
  const f = footAt(p, k, lift);
  const fx = hx + f.x;
  const fy = GROUND + f.y;
  const { jx, jy } = leg(hx, hy, fx, fy);
  return { hx, hy, jx, jy, fx, fy, up: f.y < -1.5 };
}

function Paw({ l, pal, far }: { l: LegPose; pal: Palette; far?: boolean }) {
  // a lifted paw tips its toes down a little and shows its bean
  const tilt = l.up ? 22 : 0;
  return (
    <g transform={`rotate(${tilt} ${l.fx} ${l.fy})`}>
      <ellipse cx={l.fx + 3} cy={l.fy + 1} rx={9.5} ry={5.2} fill={far ? pal.shade : pal.fur} stroke={pal.line} strokeWidth="2.2" />
      {!far && <path d={`M${l.fx + 1} ${l.fy - 2.5} v2.6 M${l.fx + 5.5} ${l.fy - 2.5} v2.6`} stroke={pal.line} strokeWidth="1" strokeLinecap="round" opacity="0.55" />}
      {l.up && !far && <ellipse cx={l.fx + 3} cy={l.fy + 4.4} rx={4.6} ry={1.8} fill={pal.bean} />}
    </g>
  );
}

/**
 * One frame of a natural walk. `phase` runs 0→1 per stride cycle; `amount` (0..1) is how far she
 * is into walking (0 = standing still). Legs move in a cat's lateral sequence
 * (back-left, front-left, back-right, front-right), the body rises and dips twice per cycle,
 * the head stays steady and the tail sways a beat behind.
 */
export function ChibiWalk({ coat = "calico", phase, amount = 1, className = "" }: { coat?: ChibiCoat; phase: number; amount?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const pal = PAL[coat];
  const k = Math.max(0, Math.min(1, amount));
  const tau = Math.PI * 2;
  const bob = 1.6 * k * Math.cos(2 * tau * phase);
  const pitch = 1.1 * k * Math.sin(tau * phase);
  const lift = 18 + bob;
  // hips and shoulders ride with the body
  const nearHind = legPose(70, 160 + bob, phase, k, 8);
  const nearFore = legPose(142, 158 + bob, phase + 0.25, k, 10);
  const farHind = legPose(82, 158 + bob, phase + 0.5, k, 8);
  const farFore = legPose(154, 156 + bob, phase + 0.75, k, 10);
  const sway = 6 * k * Math.sin(tau * phase - 1.3) + 2 * Math.sin(tau * phase * 0.5);
  const tip = 4 * Math.sin(tau * phase - 2.4);
  const tail = `M44 136 C22 128 ${17 + tip} 102 ${30 + tip} ${82 - Math.abs(tip) * 0.5}`;
  const outline = (l: LegPose, w1: number, w2: number) => (
    <>
      <path d={`M${l.hx} ${l.hy} L${l.jx} ${l.jy}`} stroke={pal.line} strokeWidth={w1 + 4.6} strokeLinecap="round" fill="none" />
      <path d={`M${l.jx} ${l.jy} L${l.fx} ${l.fy}`} stroke={pal.line} strokeWidth={w2 + 4.6} strokeLinecap="round" fill="none" />
    </>
  );
  const fill = (l: LegPose, w1: number, w2: number, colour: string) => (
    <>
      <path d={`M${l.hx} ${l.hy} L${l.jx} ${l.jy}`} stroke={colour} strokeWidth={w1} strokeLinecap="round" fill="none" />
      <path d={`M${l.jx} ${l.jy} L${l.fx} ${l.fy}`} stroke={colour} strokeWidth={w2} strokeLinecap="round" fill="none" />
    </>
  );

  return (
    <svg viewBox="0 0 250 210" className={className} aria-hidden>
      <Defs id={id} pal={pal} coat={coat} />
      <defs>
        <clipPath id={`${id}-wclip`}>
          <path d={WALK_BODY} />
        </clipPath>
      </defs>
      <ellipse cx="114" cy="201" rx={70 + 4 * k * Math.cos(2 * tau * phase)} ry="6" fill="#000" opacity="0.26" />
      <g transform={`rotate(${pitch.toFixed(2)} 110 160)`}>
        {/* far legs, in shade, behind everything */}
        {outline(farHind, 19, 14)}
        {fill(farHind, 19, 14, pal.shade)}
        <Paw l={farHind} pal={pal} far />
        {outline(farFore, 16, 14)}
        {fill(farFore, 16, 14, pal.shade)}
        <Paw l={farFore} pal={pal} far />
        {/* near legs: outline first, so the body hides the join */}
        {outline(nearHind, 21, 15)}
        {outline(nearFore, 17, 15)}
        <g transform={`rotate(${sway.toFixed(2)} 44 136)`}>
          <Tail d={tail} pal={pal} coat={coat} id={id} />
        </g>
        <g transform={`translate(0 ${lift.toFixed(2)})`}>
          <path d={WALK_BODY} fill={`url(#${id}-body)`} stroke={pal.line} strokeWidth="2.8" strokeLinejoin="round" />
          {coat === "calico" && (
            <g clipPath={`url(#${id}-wclip)`}>
              <BodyPatchesRaw />
            </g>
          )}
          <path d="M58 150 C90 164 140 164 166 146" stroke={pal.shade} strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.6" />
        </g>
        {fill(nearHind, 21, 15, pal.fur)}
        {fill(nearFore, 17, 15, pal.fur)}
        {/* the thigh's curve, turning with the back leg */}
        <path
          d={`M54 ${148 + bob} C62 ${138 + bob} ${82 + (nearHind.jx - 70) * 0.25} ${140 + bob} ${86 + (nearHind.jx - 70) * 0.3} ${158 + bob}`}
          stroke={pal.line}
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          opacity="0.55"
        />
        <Paw l={nearHind} pal={pal} />
        <Paw l={nearFore} pal={pal} />
        <Head id={id} pal={pal} coat={coat} transform={`translate(176 ${(100 + bob * 0.45).toFixed(2)}) rotate(${(1.4 * k * Math.sin(2 * tau * phase + 0.6)).toFixed(2)}) scale(0.94)`} />
      </g>
    </svg>
  );
}

/** The calico patches for the standing body (unshifted). */
function BodyPatchesRaw() {
  return (
    <>
      <path d="M70 90 C96 84 128 88 142 100 C150 108 140 122 120 124 C98 126 76 118 66 108 Z" fill={ORANGE} />
      <path d="M100 104 C116 108 132 110 142 104" stroke={ORANGE_D} strokeWidth="4" fill="none" opacity="0.4" strokeLinecap="round" />
      <path d="M30 112 C40 98 58 96 66 108 C72 120 64 136 48 138 C36 140 26 128 30 112 Z" fill={BLACK} />
      <path d="M118 140 C128 134 144 138 146 150 C148 160 134 166 124 160 C116 156 112 146 118 140 Z" fill={GREY} />
    </>
  );
}
