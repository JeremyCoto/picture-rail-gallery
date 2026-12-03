import { VISTA_HEIGHT, VISTA_WIDTH } from "@/lib/vista-scene";

import { BACK_GRASS, BACK_HILL, FAR_RIDGE, FLOWERS, MID_RIDGE, NEAR_RIDGE, SHORE, SUN, SUN_GLITTER, SUN_RAYS, SVG_FRAME } from "./vista-shapes";

const LAYER = "absolute inset-0 size-full";
// Margen de las capas que derivan: pintan más allá del encuadre para que nunca se vea un borde.
const BLEED = 220;

/**
 * Cielo de hora dorada con referencia fotográfica: cenit azul crepuscular, banda malva,
 * horizonte ámbar; el sol satura de luz su entorno y deja rayos crepusculares difusos.
 */
function SunsetSky() {
  return (
    <svg {...SVG_FRAME} className={LAYER}>
      <defs>
        <linearGradient id="sunset-sky" x1="0" y1="0" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#121c3c" />
          <stop offset=".22" stopColor="#25325e" />
          <stop offset=".4" stopColor="#4f4c7c" />
          <stop offset=".56" stopColor="#9a6680" />
          <stop offset=".7" stopColor="#d97f62" />
          <stop offset=".82" stopColor="#f5a253" />
          <stop offset=".93" stopColor="#ffc872" />
          <stop offset="1" stopColor="#ffe3a8" />
        </linearGradient>
        <radialGradient id="sunset-bloom" cx={SUN.x} cy={SUN.y} r="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fffdf2" stopOpacity="1" />
          <stop offset=".05" stopColor="#fff0bf" stopOpacity=".95" />
          <stop offset=".14" stopColor="#ffcd78" stopOpacity=".6" />
          <stop offset=".32" stopColor="#ff9b58" stopOpacity=".25" />
          <stop offset=".6" stopColor="#ff8a62" stopOpacity=".07" />
          <stop offset="1" stopColor="#ff8a62" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sunset-horizon-glow" cx={SUN.x} cy={SHORE} r="1" gradientTransform={`translate(${SUN.x} ${SHORE}) scale(1000 140) translate(${-SUN.x} ${-SHORE})`} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff2c4" stopOpacity=".9" />
          <stop offset=".4" stopColor="#ffd08a" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffb070" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sunset-rays" cx={SUN.x} cy={SUN.y} r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff3d2" stopOpacity=".5" />
          <stop offset=".45" stopColor="#ffdcaa" stopOpacity=".12" />
          <stop offset="1" stopColor="#ffdcaa" stopOpacity="0" />
        </radialGradient>
        <filter id="sunset-rays-soft" x="0" y="0" width={VISTA_WIDTH} height={VISTA_HEIGHT} filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <radialGradient id="sunset-disc" cx=".5" cy=".55">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".6" stopColor="#fffbe8" />
          <stop offset=".92" stopColor="#ffeab0" />
          <stop offset="1" stopColor="#ffd98a" />
        </radialGradient>
      </defs>
      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill="url(#sunset-sky)" />
      <path d={SUN_RAYS} fill="url(#sunset-rays)" filter="url(#sunset-rays-soft)" />
      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill="url(#sunset-bloom)" />
      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill="url(#sunset-horizon-glow)" />
      {/* Disco ligeramente achatado: la refracción lo aplasta cerca del horizonte. */}
      <ellipse cx={SUN.x} cy={SUN.y} rx="72" ry="66" fill="#fff4d0" opacity=".45" />
      <ellipse cx={SUN.x} cy={SUN.y} rx="50" ry="46" fill="url(#sunset-disc)" />
    </svg>
  );
}

/**
 * Nubes volumétricas por ruido fractal: cuerpo malva en sombra y vientre encendido por el sol
 * (el borde inferior de cada nube). Es un filtro estático: se pinta una vez y luego solo deriva
 * con transform en el compositor.
 */
function SunsetClouds() {
  const box = { x: -BLEED, y: 0, width: VISTA_WIDTH + BLEED * 2, height: SHORE };
  return (
    <svg {...SVG_FRAME} className={`${LAYER} overflow-visible will-change-transform motion-reduce:animate-none animate-[vista-drift_90s_ease-in-out_infinite_alternate]`}>
      <defs>
        <linearGradient id="sunset-cloud-light" x1="0" y1="0" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset=".1" stopColor="#f0a3a6" stopOpacity="0" />
          <stop offset=".28" stopColor="#f6a7a0" stopOpacity=".85" />
          <stop offset=".55" stopColor="#ffb27c" stopOpacity="1" />
          <stop offset=".8" stopColor="#ffd08a" stopOpacity=".9" />
          <stop offset=".95" stopColor="#ffe2a8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="sunset-cloud-sun" cx={SUN.x} cy={SUN.y} r="620" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6d6" stopOpacity=".95" />
          <stop offset=".5" stopColor="#ffd690" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffd690" stopOpacity="0" />
        </radialGradient>
        <filter id="sunset-cloud-form" {...box} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.0014 0.0105" numOctaves="5" seed="11" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.6 0 0 0 -1.62" result="shape" />
          <feComposite in="shape" in2="SourceAlpha" operator="in" result="cloud" />
          <feColorMatrix in="SourceGraphic" type="matrix" values=".46 0 0 0 .1  0 .36 0 0 .08  0 0 .44 0 .2  0 0 0 1 0" result="shadowTone" />
          <feComposite in="shadowTone" in2="cloud" operator="in" result="body" />
          <feOffset in="cloud" dy="-8" result="lifted" />
          <feComposite in="cloud" in2="lifted" operator="out" result="belly" />
          <feGaussianBlur in="belly" stdDeviation="1.6" result="bellySoft" />
          <feComposite in="SourceGraphic" in2="bellySoft" operator="in" result="lit" />
          <feGaussianBlur in="body" stdDeviation=".8" result="bodySoft" />
          <feMerge>
            <feMergeNode in="bodySoft" />
            <feMergeNode in="lit" />
            <feMergeNode in="lit" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#sunset-cloud-form)" opacity=".92">
        <rect {...box} fill="url(#sunset-cloud-light)" />
        <rect {...box} fill="url(#sunset-cloud-sun)" />
      </g>
    </svg>
  );
}

/** Montañas a contraluz con perspectiva atmosférica: más lejos, más claras y teñidas de cielo. */
function SunsetTerrain() {
  return (
    <svg {...SVG_FRAME} className={LAYER}>
      <defs>
        <linearGradient id="sunset-far" x1="0" y1="440" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a67488" />
          <stop offset="1" stopColor="#eaa07c" />
        </linearGradient>
        <linearGradient id="sunset-mid" x1="0" y1="520" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#6c5276" />
          <stop offset="1" stopColor="#b07686" />
        </linearGradient>
        <linearGradient id="sunset-near" x1="0" y1="600" x2="0" y2={SHORE} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3b3152" />
          <stop offset="1" stopColor="#5e4463" />
        </linearGradient>
        <linearGradient id="sunset-valley-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc890" stopOpacity="0" />
          <stop offset="1" stopColor="#ffc890" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="sunset-lake" x1="0" y1={SHORE} x2="0" y2={VISTA_HEIGHT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffdc9a" />
          <stop offset=".18" stopColor="#f6ad74" />
          <stop offset=".5" stopColor="#c47c78" />
          <stop offset="1" stopColor="#5a4766" />
        </linearGradient>
        <radialGradient id="sunset-light-wrap" cx={SUN.x} cy={SUN.y} r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff0c0" stopOpacity=".75" />
          <stop offset=".4" stopColor="#ffc47e" stopOpacity=".25" />
          <stop offset="1" stopColor="#ffc47e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sunset-back-hill" x1="0" y1="730" x2="0" y2={VISTA_HEIGHT} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a49250" />
          <stop offset=".3" stopColor="#6b6a35" />
          <stop offset="1" stopColor="#323a1e" />
        </linearGradient>
        <linearGradient id="sunset-back-grass" x1="0" y1="730" x2="0" y2="800" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c2a35c" />
          <stop offset="1" stopColor="#5a5a2c" />
        </linearGradient>
        <filter id="sunset-reflection-blur" x="0" y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="1.5 5" />
        </filter>
        <clipPath id="sunset-water">
          <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} />
        </clipPath>
      </defs>

      <path d={FAR_RIDGE} fill="url(#sunset-far)" stroke="#ffd9a4" strokeOpacity=".5" strokeWidth="1.2" />
      <rect y="560" width={VISTA_WIDTH} height="110" fill="url(#sunset-valley-haze)" />
      <path d={MID_RIDGE} fill="url(#sunset-mid)" stroke="#ffc796" strokeOpacity=".3" strokeWidth="1" />
      <rect y="620" width={VISTA_WIDTH} height="92" fill="url(#sunset-valley-haze)" opacity=".8" />
      <path d={NEAR_RIDGE} fill="url(#sunset-near)" />

      <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} fill="url(#sunset-lake)" />
      {/* El recorte va fuera del espejo: si comparte el transform, se voltea con él. */}
      <g clipPath="url(#sunset-water)" opacity=".5" filter="url(#sunset-reflection-blur)">
        <g transform={`translate(0 ${SHORE * 2}) scale(1 -1)`}>
          <path d={MID_RIDGE} fill="#8a5a78" />
          <path d={NEAR_RIDGE} fill="#4d3a5c" />
        </g>
      </g>
      <g stroke="#fff4d2" strokeLinecap="round">
        <path d={SUN_GLITTER.soft} strokeWidth="1.4" strokeOpacity=".45" />
        <path d={SUN_GLITTER.bright} strokeWidth="2" strokeOpacity=".9" />
      </g>
      <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} fill="url(#sunset-light-wrap)" />

      <path d={BACK_HILL.path} fill="url(#sunset-back-hill)" stroke="#ffd98c" strokeOpacity=".7" strokeWidth="1.6" />
      <path d={BACK_GRASS} fill="url(#sunset-back-grass)" opacity=".85" />
      <path d={FLOWERS.cream} stroke="#ffeec4" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

/** Bandada lejana a contraluz cruzando el cielo: solo transform (compositor). */
function Birds() {
  return (
    <div className="absolute left-0 top-[20%] will-change-transform motion-reduce:hidden animate-[vista-flight_56s_linear_2s_infinite]">
      <svg aria-hidden="true" viewBox="0 0 80 30" className="h-5 w-14 fill-none stroke-[#2a2238]/65 animate-[vista-flap_0.9s_ease-in-out_infinite] [stroke-linecap:round] [stroke-width:1.5]">
        <path d="M4 12q5-6 10 0q5-6 10 0" />
        <path d="M30 4q4-5 8 0q4-5 8 0" />
        <path d="M44 20q4-5 8 0q4-5 8 0" />
        <path d="M62 10q3-4 6 0q3-4 6 0" />
      </svg>
    </div>
  );
}

/** Atardecer de hora dorada: sol poniéndose sobre el lago, nubes encendidas y pradera a contraluz. */
export function VistaSunset() {
  return (
    <div className="absolute inset-0 dark:hidden">
      <SunsetSky />
      <SunsetClouds />
      <Birds />
      <SunsetTerrain />
    </div>
  );
}
