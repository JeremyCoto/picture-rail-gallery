import { expect, test } from "@playwright/test";

import { DEFAULT_AMBIENCE, isWallId, parseAmbience, WALLS } from "../lib/gallery-ambience";
import { createRandom, ridgePath, starField, VISTA_WIDTH } from "../lib/vista-scene";

// Pruebas unitarias de la lógica pura (no abren el navegador).
test.describe("parseAmbience", () => {
  test("returns the default for empty, malformed or foreign data", () => {
    expect(parseAmbience(null)).toEqual(DEFAULT_AMBIENCE);
    expect(parseAmbience("{not json")).toEqual(DEFAULT_AMBIENCE);
    expect(parseAmbience("42")).toEqual(DEFAULT_AMBIENCE);
    expect(parseAmbience("null")).toEqual(DEFAULT_AMBIENCE);
  });

  test("keeps valid fields and repairs invalid ones", () => {
    expect(parseAmbience(JSON.stringify({ wall: "vista", night: true }))).toEqual({ wall: "vista", night: true });
    expect(parseAmbience(JSON.stringify({ wall: "marble", night: "yes" }))).toEqual({ wall: "gallery", night: false });
  });

  test("every declared wall is a valid id", () => {
    for (const wall of WALLS) expect(isWallId(wall.id)).toBe(true);
    expect(isWallId("<script>")).toBe(false);
  });
});

test.describe("vista geometry", () => {
  test("is deterministic so server and client render the same SVG", () => {
    const options = { seed: 15, base: 618, amplitude: 140, roughness: 0.5 };
    expect(ridgePath(options)).toBe(ridgePath(options));
    expect(starField(42, 50, 560)).toEqual(starField(42, 50, 560));
    expect(createRandom(1)()).toBe(createRandom(1)());
  });

  test("ridges are closed polygons spanning the full width", () => {
    const path = ridgePath({ seed: 3, base: 470, amplitude: 230, roughness: 0.55 });
    expect(path.startsWith("M0,900 L0,")).toBe(true);
    expect(path.endsWith(`L${VISTA_WIDTH},900 Z`)).toBe(true);
  });

  test("stars stay inside the sky", () => {
    for (const star of starField(42, 220, 560)) {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThanOrEqual(VISTA_WIDTH);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThanOrEqual(560);
      expect([0, 1, 2]).toContain(star.layer);
    }
  });
});
