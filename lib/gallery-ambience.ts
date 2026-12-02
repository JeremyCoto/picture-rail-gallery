export const WALLS = [
  { id: "gallery", label: "Gallery" },
  { id: "plaster", label: "Plaster" },
  { id: "concrete", label: "Concrete" },
  { id: "brick", label: "Brick" },
  { id: "wood", label: "Wood" },
  { id: "vista", label: "Vista" },
] as const;

export type WallId = (typeof WALLS)[number]["id"];

export interface Ambience {
  wall: WallId;
  night: boolean;
}

export const DEFAULT_AMBIENCE: Ambience = { wall: "gallery", night: false };

export function isWallId(value: unknown): value is WallId {
  return WALLS.some((wall) => wall.id === value);
}

/** Lee el ambiente guardado; cualquier valor inválido vuelve al predeterminado. */
export function parseAmbience(raw: string | null): Ambience {
  if (!raw) return DEFAULT_AMBIENCE;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return DEFAULT_AMBIENCE;
    const { wall, night } = data as Record<string, unknown>;
    return { wall: isWallId(wall) ? wall : DEFAULT_AMBIENCE.wall, night: night === true };
  } catch {
    return DEFAULT_AMBIENCE;
  }
}
