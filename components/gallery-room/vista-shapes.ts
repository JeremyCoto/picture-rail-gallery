import {
  auroraRibbon,
  dotPath,
  fireflies,
  glitterPath,
  grassPath,
  meadowDots,
  milkyWay,
  ridgePath,
  rollingHill,
  starField,
  sunRays,
  VISTA_HEIGHT,
  VISTA_WIDTH,
} from "@/lib/vista-scene";

// Geometría compartida por el atardecer y la noche: misma silueta, distinta luz.
// Se calcula una vez por módulo y es determinista (mismo SVG en servidor y cliente).

export const VIEWBOX = `0 0 ${VISTA_WIDTH} ${VISTA_HEIGHT}`;
export const SVG_FRAME = {
  "aria-hidden": true,
  viewBox: VIEWBOX,
  preserveAspectRatio: "xMidYMax slice",
} as const;

export const SHORE = 712;
// El sol se pone sobre el agua abierta, a la derecha, bajo la línea de cuadros: siempre visible.
export const SUN = { x: 1270, y: 676 } as const;
export const MOON = { x: 1250, y: 250 } as const;

export const FAR_RIDGE = ridgePath({ seed: 3, base: 500, amplitude: 260, roughness: 0.58, tilt: 330 });
export const MID_RIDGE = ridgePath({ seed: 8, base: 590, amplitude: 170, roughness: 0.54, tilt: 190 });
export const NEAR_RIDGE = ridgePath({ seed: 15, base: 640, amplitude: 90, roughness: 0.5, tilt: 130 });

export const BACK_HILL = rollingHill({ seed: 31, base: 788, amplitude: 52 });
export const FRONT_HILL = rollingHill({ seed: 47, base: 852, amplitude: 38 });

export const BACK_GRASS = grassPath({ seed: 5, hill: BACK_HILL, spacing: 13, minHeight: 6, maxHeight: 15 });
export const FRONT_GRASS = grassPath({ seed: 9, hill: FRONT_HILL, spacing: 8, minHeight: 10, maxHeight: 30 });

export const FLOWERS = {
  gold: dotPath(meadowDots(61, 34, FRONT_HILL, 34)),
  coral: dotPath(meadowDots(62, 22, FRONT_HILL, 30)),
  cream: dotPath(meadowDots(63, 26, BACK_HILL, 18)),
};

export const SUN_RAYS = sunRays(12, SUN, 13, 1100);
export const SUN_GLITTER = {
  bright: glitterPath({ seed: 21, x: SUN.x, top: SHORE + 2, bottom: 800, count: 90 }),
  soft: glitterPath({ seed: 22, x: SUN.x, top: SHORE + 2, bottom: 820, count: 140 }),
};

export const STARS = starField(42, 240, 600);
export const MILKY_WAY = dotPath(milkyWay(77, 420, { x: 80, y: 600 }, { x: 1560, y: 40 }, 80));

export const AURORA = {
  back: auroraRibbon({ seed: 101, base: 420, height: 250, amplitude: 40 }),
  mid: auroraRibbon({ seed: 202, base: 370, height: 200, amplitude: 56 }),
  front: auroraRibbon({ seed: 303, base: 450, height: 150, amplitude: 32 }),
};

export const FIREFLIES = fireflies(17, 18);
