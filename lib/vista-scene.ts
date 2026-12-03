/** Geometría del paisaje "Vista": pura y con semilla fija, idéntica en servidor y cliente. */

export const VISTA_WIDTH = 1600;
export const VISTA_HEIGHT = 900;
const RIDGE_STEPS = 7;
const HILL_SAMPLES = 128;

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
  /** Inclinación: cuánto baja la cresta de izquierda a derecha (abre el horizonte a un lado). */
  tilt?: number;
}

export interface Star {
  x: number;
  y: number;
  r: number;
  /** Capa de parpadeo (0–2): cada una late a un ritmo distinto. */
  layer: 0 | 1 | 2;
}

export interface Point {
  x: number;
  y: number;
}

export interface Hill {
  path: string;
  /** Altura exacta de la loma en x: sirve para plantar hierba y flores sobre su borde. */
  yAt: (x: number) => number;
}

export interface Firefly {
  left: number;
  bottom: number;
  size: number;
  duration: number;
  delay: number;
  dx: number;
  dy: number;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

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
export function ridgePath({ seed, base, amplitude, roughness, floor = VISTA_HEIGHT, tilt = 0 }: RidgeOptions): string {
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
  const points = heights.map((y, i) => `${Math.round(i * step)},${Math.round(y + (tilt * i) / (count - 1))}`);
  return `M0,${floor} L${points.join(" L")} L${VISTA_WIDTH},${floor} Z`;
}

/** Loma suave (suma de senos con fase aleatoria): pradera ondulada, sin picos. */
export function rollingHill({ seed, base, amplitude, floor = VISTA_HEIGHT }: { seed: number; base: number; amplitude: number; floor?: number }): Hill {
  const random = createRandom(seed);
  const waves = [
    { cycles: 1.1, weight: 0.55 },
    { cycles: 2.7, weight: 0.3 },
    { cycles: 6.3, weight: 0.15 },
  ].map(({ cycles, weight }) => ({
    frequency: (cycles * Math.PI * 2) / VISTA_WIDTH,
    phase: random() * Math.PI * 2,
    amplitude: amplitude * weight,
  }));
  const yAt = (x: number) => waves.reduce((y, wave) => y + Math.sin(x * wave.frequency + wave.phase) * wave.amplitude, base);
  const step = VISTA_WIDTH / HILL_SAMPLES;
  const points = Array.from({ length: HILL_SAMPLES + 1 }, (_, i) => `${round1(i * step)},${round1(yAt(i * step))}`);
  return { path: `M0,${floor} L${points.join(" L")} L${VISTA_WIDTH},${floor} Z`, yAt };
}

/** Briznas de hierba plantadas sobre el borde de una loma, en un único path (un solo nodo del DOM). */
export function grassPath({ seed, hill, spacing, minHeight, maxHeight }: { seed: number; hill: Hill; spacing: number; minHeight: number; maxHeight: number }): string {
  const random = createRandom(seed);
  const blades: string[] = [];
  for (let x = -6; x < VISTA_WIDTH + 6; x += spacing * (0.55 + random() * 0.9)) {
    const base = hill.yAt(x) + 4;
    const height = minHeight + random() * (maxHeight - minHeight);
    const lean = (random() - 0.5) * height * 0.8;
    const width = 2.4 + random() * 2.6;
    blades.push(
      `M${round1(x)} ${round1(base)}Q${round1(x + lean * 0.25)} ${round1(base - height * 0.6)} ${round1(x + lean)} ${round1(base - height)}` +
        `Q${round1(x + width * 0.7 + lean * 0.2)} ${round1(base - height * 0.45)} ${round1(x + width)} ${round1(base)}Z`,
    );
  }
  return blades.join("");
}

/** Puntos repartidos justo bajo el borde de una loma (flores silvestres). */
export function meadowDots(seed: number, count: number, hill: Hill, depth: number): Point[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const x = Math.round(random() * VISTA_WIDTH);
    return { x, y: Math.round(hill.yAt(x) + 6 + random() * depth) };
  });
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

/** Polvo de la Vía Láctea: estrellas concentradas (casi gaussianas) a lo largo de una banda diagonal. */
export function milkyWay(seed: number, count: number, from: Point, to: Point, spread: number): Point[] {
  const random = createRandom(seed);
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const normal = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length };
  return Array.from({ length: count }, () => {
    const t = random();
    const offset = ((random() + random() + random() - 1.5) / 1.5) * spread;
    return {
      x: Math.round(from.x + (to.x - from.x) * t + normal.x * offset),
      y: Math.round(from.y + (to.y - from.y) * t + normal.y * offset),
    };
  });
}

/** Muchos puntos en un solo path: subtrayectos de longitud cero con remate redondo. */
export function dotPath(points: readonly Point[]): string {
  return points.map((point) => `M${point.x} ${point.y}h0`).join("");
}

/** Cortina de aurora: borde inferior ondulado y altura que respira a lo largo del cielo. */
export function auroraRibbon({ seed, base, height, amplitude }: { seed: number; base: number; height: number; amplitude: number }): string {
  const random = createRandom(seed);
  const phaseA = random() * Math.PI * 2;
  const phaseB = random() * Math.PI * 2;
  const samples = 48;
  const step = VISTA_WIDTH / samples;
  const bottom = Array.from({ length: samples + 1 }, (_, i) => {
    const x = i * step;
    return { x, y: base + Math.sin((x / VISTA_WIDTH) * Math.PI * 3 + phaseA) * amplitude };
  });
  const top = bottom.map(({ x, y }) => ({ x, y: y - height * (0.65 + 0.35 * Math.sin((x / VISTA_WIDTH) * Math.PI * 5 + phaseB)) }));
  const edge = (points: Point[]) => points.map((p) => `${round1(p.x)},${round1(p.y)}`).join(" L");
  return `M${edge(bottom)} L${edge([...top].reverse())} Z`;
}

/** Rayos crepusculares: cuñas finas que salen del sol hacia el cielo. */
export function sunRays(seed: number, center: Point, count: number, length: number): string {
  const random = createRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    const angle = Math.PI + (Math.PI * (i + 0.5 + (random() - 0.5) * 0.6)) / count;
    const spread = 0.012 + random() * 0.02;
    const tip = (delta: number) => `${round1(center.x + Math.cos(angle + delta) * length)},${round1(center.y + Math.sin(angle + delta) * length)}`;
    return `M${center.x},${center.y} L${tip(-spread)} L${tip(spread)} Z`;
  }).join("");
}

/** Luciérnagas sobre la pradera: posición en % del contenedor y un vagabundeo propio. */
export function fireflies(seed: number, count: number): Firefly[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => ({
    left: round1(3 + random() * 94),
    bottom: round1(2 + random() * 17),
    size: round1(2 + random() * 2.2),
    duration: round1(5 + random() * 6),
    delay: round1(-random() * 10),
    dx: Math.round((random() - 0.5) * 70),
    dy: Math.round(-12 - random() * 40),
  }));
}

/**
 * Camino de destellos del sol sobre el agua: trazos horizontales cortos que se abren
 * con la distancia a la orilla (perspectiva), concentrados bajo el sol.
 */
export function glitterPath({ seed, x, top, bottom, count }: { seed: number; x: number; top: number; bottom: number; count: number }): string {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => {
    const depth = random();
    const y = top + depth * depth * (bottom - top);
    const spread = 18 + ((y - top) / (bottom - top)) * 150;
    const offset = ((random() + random() + random() - 1.5) / 1.5) * spread;
    const length = 4 + random() * (10 + depth * 46);
    return `M${round1(x + offset - length / 2)} ${round1(y)}h${round1(length)}`;
  }).join("");
}
