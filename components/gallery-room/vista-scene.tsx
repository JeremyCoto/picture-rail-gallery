import { ridgePath, starField, VISTA_HEIGHT, VISTA_WIDTH, type Star } from "@/lib/vista-scene";

const SHORE = 715;
const VIEWBOX = `0 0 ${VISTA_WIDTH} ${VISTA_HEIGHT}`;

// Geometría calculada una sola vez por módulo (determinista: misma salida en SSR y cliente).
const FAR = ridgePath({ seed: 3, base: 470, amplitude: 230, roughness: 0.55 });
const MID = ridgePath({ seed: 8, base: 545, amplitude: 200, roughness: 0.52 });
const NEAR = ridgePath({ seed: 15, base: 618, amplitude: 140, roughness: 0.5 });
const HILLS = ridgePath({ seed: 22, base: 690, amplitude: 60, roughness: 0.6 });
const STARS = starField(42, 220, 560);
const STAR_LAYERS = [0, 1, 2] as const;
const TWINKLE = [
  "animate-[vista-twinkle_3.4s_ease-in-out_infinite]",
  "animate-[vista-twinkle_5.1s_ease-in-out_1.2s_infinite]",
  "animate-[vista-twinkle_7.3s_ease-in-out_2.6s_infinite]",
] as const;

interface Palette {
  id: "day" | "night";
  sky: [string, string, string];
  ridges: [string, string, string, string];
  lake: [string, string];
}

const DAY: Palette = {
  id: "day",
  sky: ["#c9dcea", "#efe3d6", "#f7e9d8"],
  ridges: ["#b9c7d4", "#96a9b9", "#6f8494", "#4e6373"],
  lake: ["#dbe4ea", "#eef1f3"],
};

const NIGHT: Palette = {
  id: "night",
  sky: ["#03060f", "#0a1530", "#182446"],
  ridges: ["#1c2949", "#141e38", "#0d152b", "#080e1f"],
  lake: ["#0b1428", "#050913"],
};

function Landscape({ palette }: { palette: Palette }) {
  const { id, sky, ridges, lake } = palette;
  const [far, mid, near, hills] = ridges;
  const night = id === "night";
  return (
    <svg aria-hidden="true" viewBox={VIEWBOX} preserveAspectRatio="xMidYMax slice" className={`absolute inset-0 size-full ${night ? "hidden dark:block" : "dark:hidden"}`}>
      <defs>
        <linearGradient id={`vista-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset=".55" stopColor={sky[1]} />
          <stop offset=".8" stopColor={sky[2]} />
        </linearGradient>
        <linearGradient id={`vista-lake-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lake[0]} />
          <stop offset="1" stopColor={lake[1]} />
        </linearGradient>
        <linearGradient id={`vista-haze-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? "#3a4f86" : "#ffffff"} stopOpacity="0" />
          <stop offset="1" stopColor={night ? "#3a4f86" : "#ffffff"} stopOpacity={night ? ".22" : ".55"} />
        </linearGradient>
        <radialGradient id={`vista-light-${id}`}>
          <stop offset="0" stopColor={night ? "#c9d6ff" : "#fff3dc"} stopOpacity={night ? ".35" : ".9"} />
          <stop offset="1" stopColor={night ? "#c9d6ff" : "#fff3dc"} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`vista-glint-${id}`}>
          <stop offset="0" stopColor={night ? "#fff8e6" : "#ffffff"} stopOpacity={night ? ".5" : ".55"} />
          <stop offset="1" stopColor={night ? "#fff8e6" : "#ffffff"} stopOpacity="0" />
        </radialGradient>
        {night && (
          <radialGradient id="vista-aurora">
            <stop offset="0" stopColor="#38e0b0" stopOpacity=".2" />
            <stop offset=".55" stopColor="#3a8bd9" stopOpacity=".08" />
            <stop offset="1" stopColor="#3a8bd9" stopOpacity="0" />
          </radialGradient>
        )}
        <clipPath id={`vista-water-${id}`}>
          <rect x="0" y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} />
        </clipPath>
      </defs>

      <rect width={VISTA_WIDTH} height={VISTA_HEIGHT} fill={`url(#vista-sky-${id})`} />
      {night && <ellipse cx="520" cy="400" rx="760" ry="150" transform="rotate(-7 520 400)" fill="url(#vista-aurora)" />}
      <circle cx="1170" cy={night ? 230 : 455} r="260" fill={`url(#vista-light-${id})`} />
      <circle cx="1170" cy={night ? 230 : 455} r={night ? 28 : 54} fill={night ? "#f2eddc" : "#fff7ea"} />
      {night && <circle cx="1161" cy="223" r="24" fill="#f2eddc" opacity=".25" />}

      <path d={FAR} fill={far} />
      <rect y="380" width={VISTA_WIDTH} height="200" fill={`url(#vista-haze-${id})`} />
      <path d={MID} fill={mid} />
      <rect y="470" width={VISTA_WIDTH} height="170" fill={`url(#vista-haze-${id})`} opacity=".7" />
      <path d={NEAR} fill={near} />
      <path d={HILLS} fill={hills} />

      <rect y={SHORE} width={VISTA_WIDTH} height={VISTA_HEIGHT - SHORE} fill={`url(#vista-lake-${id})`} />
      {/* Reflejo: las crestas cercanas espejadas sobre la orilla. */}
      <g clipPath={`url(#vista-water-${id})`} opacity={night ? ".55" : ".3"} transform={`translate(0 ${SHORE * 2}) scale(1 -1)`}>
        <path d={NEAR} fill={near} />
        <path d={HILLS} fill={hills} />
      </g>
      <ellipse cx="1170" cy={SHORE + 70} rx="34" ry="120" fill={`url(#vista-glint-${id})`} />
      <g stroke={night ? "#dfe6ff" : "#ffffff"} strokeOpacity={night ? ".22" : ".6"} strokeLinecap="round">
        <path d={`M1120 ${SHORE + 24}h100M1140 ${SHORE + 46}h64M1104 ${SHORE + 70}h128M1150 ${SHORE + 98}h44`} strokeWidth="1.5" />
        <path d={`M180 ${SHORE + 40}h90M420 ${SHORE + 88}h60M760 ${SHORE + 52}h120M1400 ${SHORE + 76}h70`} strokeWidth="1" />
      </g>
    </svg>
  );
}

function StarLayer({ layer, stars }: { layer: Star["layer"]; stars: Star[] }) {
  return (
    <svg aria-hidden="true" viewBox={VIEWBOX} preserveAspectRatio="xMidYMax slice" className={`absolute inset-0 hidden size-full will-change-[opacity] motion-reduce:animate-none dark:block ${TWINKLE[layer]}`}>
      <g fill="#f4f6ff">
        {stars.filter((star) => star.layer === layer).map((star) => (
          <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.r} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Ventanal con paisaje detrás del riel: amanecer con neblina en claro, cielo nocturno con luna,
 * aurora, estrellas y alguna estrella fugaz en oscuro. Solo se animan opacity y transform (compositor).
 */
export function VistaScene() {
  return (
    <div aria-hidden="true" data-vista className="pointer-events-none absolute inset-0 overflow-hidden">
      <Landscape palette={DAY} />
      <Landscape palette={NIGHT} />
      {STAR_LAYERS.map((layer) => <StarLayer key={layer} layer={layer} stars={STARS} />)}
      <span className="absolute left-[8%] top-[9%] hidden h-px w-44 origin-left bg-linear-to-r from-transparent via-white/80 to-white will-change-transform motion-reduce:hidden dark:block animate-[vista-meteor_14s_linear_4s_infinite] opacity-0" />
      <span className="absolute inset-x-[-10%] bottom-[16%] h-[24%] bg-[radial-gradient(60%_50%_at_50%_50%,color-mix(in_oklab,white_55%,transparent),transparent)] will-change-transform motion-reduce:animate-none dark:bg-[radial-gradient(60%_50%_at_50%_50%,color-mix(in_oklab,#5b72b0_18%,transparent),transparent)] animate-[vista-drift_38s_ease-in-out_infinite_alternate]" />
      {/* Marco del ventanal: montantes finos que dicen "esto es una ventana", no un fondo de pantalla. */}
      <span className="absolute inset-y-0 left-1/3 w-[3px] bg-foreground/10 shadow-[1px_0_0_color-mix(in_oklab,white_30%,transparent)] dark:bg-black/50 dark:shadow-[1px_0_0_color-mix(in_oklab,white_6%,transparent)]" />
      <span className="absolute inset-y-0 left-2/3 w-[3px] bg-foreground/10 shadow-[1px_0_0_color-mix(in_oklab,white_30%,transparent)] dark:bg-black/50 dark:shadow-[1px_0_0_color-mix(in_oklab,white_6%,transparent)]" />
    </div>
  );
}
