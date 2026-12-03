import { dotPath, VISTA_HEIGHT, VISTA_WIDTH, type Star } from "@/lib/vista-scene";

import { AURORA, BACK_GRASS, BACK_HILL, FAR_RIDGE, MID_RIDGE, MILKY_WAY, MOON, NEAR_RIDGE, SHORE, STARS, SVG_FRAME } from "./vista-shapes";

const LAYER = "absolute inset-0 size-full";
const TWINKLE = [
  "animate-[vista-twinkle_3.4s_ease-in-out_infinite]",
  "animate-[vista-twinkle_5.1s_ease-in-out_1.2s_infinite]",
  "animate-[vista-twinkle_7.3s_ease-in-out_2.6s_infinite]",
] as const;
const STAR_LAYERS = ([0, 1, 2] as const).map((layer) => {
  const stars = STARS.filter((star) => star.layer === layer);
  const bright = (star: Star) => star.r >= 1.1;
  return { layer, faint: dotPath(stars.filter((star) => !bright(star))), bright: dotPath(stars.filter(bright)) };
});
// Cráteres de la luna: [dx, dy, r, opacidad] relativos al centro.
const CRATERS = [
  [-9, -6, 7, 0.09],
  [8, 9, 5, 0.08],
  [11, -10, 3.5, 0.07],
  [-4, 13, 3, 0.06],
] as const;

function NightSky() {
  return (
    <svg {...SVG_FRAME} className={LAYER}>
      <defs>
        <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#01030b" />
          <stop offset=".34" stopColor="#06102b" />
          <stop offset=".58" stopColor="#0e2149" />
          <stop offset=".72" stopColor="#173a5e" />
          <stop offset="1" stopColor="#0b1730" />
        </linearGradient>
        <radialGradient id="night-milky">
          <stop offset="0" stopColor="#d8ccff" stopOpacity=".3" />
          <stop offset=".45" stopColor="#8fa4ff" stopOpacity=".13" />
          <stop offset="1" stopColor="#8fa4ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="night-moon-glow" cx={MOON.x} cy={MOON.y} r="320" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#e6ecff" stopOpacity=".42" />
          <stop offset=".18" stopColor="#b7c6ff" stopOpacity=".16" />
          <stop offset="1" stopColor="#b7c6ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="night-moon" cx=".4" cy=".38">
          <stop offset="0" stopColor="#fffdf3" />
          <stop offset=".75" stopColor="#efe9d6" />
          <stop offset="1" stopColor="#d8d2c0" />
        </radialGradient>
      </defs>
      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill="url(#night-sky)" />
      <g transform="rotate(-20.7 820 320)">
        <ellipse cx="820" cy="320" rx="900" ry="120" fill="url(#night-milky)" />
        <ellipse cx="820" cy="320" rx="760" ry="46" fill="url(#night-milky)" />
      </g>
      <path d={MILKY_WAY} stroke="#e9e6ff" strokeWidth="1.4" strokeLinecap="round" opacity=".8" />
      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill="url(#night-moon-glow)" />
      <circle cx={MOON.x} cy={MOON.y} r="30" fill="url(#night-moon)" />
      {CRATERS.map(([dx, dy, r, opacity]) => (
        <circle key={`${dx}-${dy}`} cx={MOON.x + dx} cy={MOON.y + dy} r={r} fill="#6c6a7a" opacity={opacity} />
      ))}
    </svg>
  );
}

function StarLayer({ layer, faint, bright }: (typeof STAR_LAYERS)[number]) {
  return (
    <svg {...SVG_FRAME} className={`${LAYER} will-change-[opacity] motion-reduce:animate-none ${TWINKLE[layer]}`}>
      <g stroke="#f4f6ff" strokeLinecap="round">
        <path d={faint} strokeWidth="1.6" />
        <path d={bright} strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Dos capas de aurora con ritmos distintos: se mecen y respiran solo con transform/opacity. */
function Aurora() {
  return (
    <>
      <svg {...SVG_FRAME} className={`${LAYER} origin-bottom overflow-visible will-change-transform motion-reduce:animate-none animate-[vista-aurora_16s_ease-in-out_infinite_alternate]`}>
        <defs>
          <linearGradient id="night-aurora" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a46bff" stopOpacity="0" />
            <stop offset=".35" stopColor="#8a72ff" stopOpacity=".28" />
            <stop offset=".72" stopColor="#36e0c4" stopOpacity=".6" />
            <stop offset=".93" stopColor="#6dffb8" stopOpacity=".85" />
            <stop offset="1" stopColor="#5dffb0" stopOpacity="0" />
          </linearGradient>
          <filter id="night-aurora-soft" x="-200" y="-100" width="2000" height="900" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <g filter="url(#night-aurora-soft)">
          <path d={AURORA.back} fill="url(#night-aurora)" opacity=".7" />
          <path d={AURORA.mid} fill="url(#night-aurora)" opacity=".9" />
        </g>
      </svg>
      <svg {...SVG_FRAME} className={`${LAYER} origin-bottom overflow-visible will-change-transform motion-reduce:animate-none animate-[vista-aurora_11s_ease-in-out_-5s_infinite_alternate-reverse]`}>
        <defs>
          <filter id="night-aurora-veil" x="-200" y="-100" width="2000" height="900" filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path d={AURORA.front} fill="url(#night-aurora)" opacity=".6" filter="url(#night-aurora-veil)" />
      </svg>
    </>
  );
}

function NightTerrain() {
  return (
    <svg {...SVG_FRAME} className={LAYER}>
      <defs>
        <linearGradient id="night-far" x1="0" y1="420" x2="0" y2="720" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1c2c58" />
          <stop offset="1" stopColor="#1d4060" />
        </linearGradient>
        <linearGradient id="night-lake" x1="0" y1={SHORE} x2="0" y2={VISTA_HEIGHT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#16345a" />
          <stop offset=".4" stopColor="#0b1a38" />
          <stop offset="1" stopColor="#030712" />
        </linearGradient>
        <linearGradient id="night-back-hill" x1="0" y1="720" x2="0" y2={VISTA_HEIGHT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#173238" />
          <stop offset="1" stopColor="#050c0e" />
        </linearGradient>
        <radialGradient id="night-glint">
          <stop offset="0" stopColor="#f3f5ff" stopOpacity=".75" />
          <stop offset="1" stopColor="#c6d2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="night-aurora-reflection">
          <stop offset="0" stopColor="#4cf2bc" stopOpacity=".22" />
          <stop offset="1" stopColor="#4cf2bc" stopOpacity="0" />
        </radialGradient>
        <clipPath id="night-water">
          <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} />
        </clipPath>
      </defs>

      <path d={FAR_RIDGE} fill="url(#night-far)" stroke="#a9bcff" strokeOpacity=".32" strokeWidth="1.4" />
      <path d={MID_RIDGE} fill="#111d3e" stroke="#8ea4ee" strokeOpacity=".2" strokeWidth="1.2" />
      <path d={NEAR_RIDGE} fill="#0a1330" />

      <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} fill="url(#night-lake)" />
      {/* El recorte va fuera del espejo: si comparte el transform, se voltea con él. */}
      <g clipPath="url(#night-water)" opacity=".6">
        <g transform={`translate(0 ${SHORE * 2}) scale(1 -1)`}>
          <path d={MID_RIDGE} fill="#0e1a38" />
          <path d={NEAR_RIDGE} fill="#081026" />
        </g>
      </g>
      <ellipse cx="640" cy={SHORE + 30} rx="520" ry="40" fill="url(#night-aurora-reflection)" />
      <ellipse cx={MOON.x} cy={SHORE + 46} rx="26" ry="90" fill="url(#night-glint)" />
      <g stroke="#dfe7ff" strokeLinecap="round">
        <path d={`M${MOON.x - 44} ${SHORE + 12}h88M${MOON.x - 28} ${SHORE + 26}h56M${MOON.x - 56} ${SHORE + 42}h112M${MOON.x - 18} ${SHORE + 60}h36`} strokeWidth="1.6" strokeOpacity=".5" />
        <path d={`M200 ${SHORE + 22}h90M520 ${SHORE + 34}h60M820 ${SHORE + 16}h110`} strokeWidth="1" strokeOpacity=".18" />
      </g>

      <path d={BACK_HILL.path} fill="url(#night-back-hill)" stroke="#9fb6ff" strokeOpacity=".16" strokeWidth="1.5" />
      <path d={BACK_GRASS} fill="#0c1c1e" />
    </svg>
  );
}

/** Noche despejada: Vía Láctea, luna llena, aurora viva, estrellas que titilan y lago que lo refleja. */
export function VistaNight() {
  return (
    <div className="absolute inset-0 hidden dark:block">
      <NightSky />
      {STAR_LAYERS.map((layer) => <StarLayer key={layer.layer} {...layer} />)}
      <span className="absolute left-[8%] top-[9%] h-px w-44 origin-left bg-linear-to-r from-transparent via-white/80 to-white opacity-0 will-change-transform motion-reduce:hidden animate-[vista-meteor_14s_linear_4s_infinite]" />
      <Aurora />
      <NightTerrain />
    </div>
  );
}
