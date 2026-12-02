/** Geometría del paisaje "Vista": pura y con semilla fija, idéntica en servidor y cliente. */

export const VISTA_WIDTH = 1600;
export const VISTA_HEIGHT = 900;
const RIDGE_STEPS = 7;

export interface RidgeOptions {
  seed: number;
  /** Altura media de la cresta, en unidades del viewBox. */
  base: number;
  /** Desplazamiento vertical máximo en la primera subdivisión. */
  amplitude: number;
  /** 0–1: cuánto se reduce el desplazamiento en cada nivel (más alto = más escarpado). */
  roughness: number;
  /** Hasta dónde se cierra el polígono hacia abajo. */
  floor?: number;
}

export interface Star {
  x: number;
  y: number;
  r: number;
  /** Capa de parpadeo (0–2): cada una late a un ritmo distinto. */
  layer: 0 | 1 | 2;
}

/** PRNG mulberry32: determinista y suficiente para geometría decorativa. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cresta montañosa por desplazamiento de punto medio, cerrada como polígono relleno. */
export function ridgePath({ seed, base, amplitude, roughness, floor = VISTA_HEIGHT }: RidgeOptions): string {
  const random = createRandom(seed);
  const count = 2 ** RIDGE_STEPS + 1;
  const heights = Array.from({ length: count }, () => base);
  heights[0] = base + (random() - 0.5) * amplitude;
  heights[count - 1] = base + (random() - 0.5) * amplitude;

  let span = count - 1;
  let scale = amplitude;
  while (span > 1) {
    const half = span / 2;
    for (let start = 0; start < count - 1; start += span) {
      const left = heights[start] ?? base;
      const right = heights[start + span] ?? base;
      heights[start + half] = (left + right) / 2 + (random() - 0.5) * scale;
    }
    span = half;
    scale *= roughness;
  }

  const step = VISTA_WIDTH / (count - 1);
  const points = heights.map((y, i) => `${Math.round(i * step)},${Math.round(y)}`);
  return `M0,${floor} L${points.join(" L")} L${VISTA_WIDTH},${floor} Z`;
}

/** Estrellas en la mitad superior del cielo, más densas y pequeñas hacia arriba. */
export function starField(seed: number, count: number, horizon: number): Star[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    return {
      x: Math.round(random() * VISTA_WIDTH),
      y: Math.round(depth * depth * horizon),
      r: Math.round((0.5 + random() * random() * 1.4) * 10) / 10,
      layer: Math.floor(random() * 3) as Star["layer"],
    };
  });
}
