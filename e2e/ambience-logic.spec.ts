import { expect, test } from "@playwright/test";

import { DEFAULT_AMBIENCE, isWallId, parseAmbience, WALLS } from "../lib/gallery-ambience";
import { auroraRibbon, createRandom, dotPath, fireflies, grassPath, milkyWay, ridgePath, rollingHill, starField, VISTA_HEIGHT, VISTA_WIDTH } from "../lib/vista-scene";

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

  test("rolling hills stay within their amplitude and grass grows on their edge", () => {
    const hill = rollingHill({ seed: 47, base: 852, amplitude: 38 });
    for (let x = 0; x <= VISTA_WIDTH; x += 25) {
      expect(Math.abs(hill.yAt(x) - 852)).toBeLessThanOrEqual(38);
    }
    expect(hill.path.endsWith(`L${VISTA_WIDTH},${VISTA_HEIGHT} Z`)).toBe(true);
    const grass = grassPath({ seed: 9, hill, spacing: 8, minHeight: 10, maxHeight: 30 });
    expect(grass).toBe(grassPath({ seed: 9, hill, spacing: 8, minHeight: 10, maxHeight: 30 }));
    expect(grass).not.toMatch(/NaN|Infinity/);
  });

  test("night details are deterministic and well formed", () => {
    const band = milkyWay(77, 100, { x: 80, y: 600 }, { x: 1560, y: 40 }, 80);
    expect(band).toEqual(milkyWay(77, 100, { x: 80, y: 600 }, { x: 1560, y: 40 }, 80));
    expect(dotPath([{ x: 1, y: 2 }, { x: 3, y: 4 }])).toBe("M1 2h0M3 4h0");
    const ribbon = auroraRibbon({ seed: 101, base: 520, height: 230, amplitude: 38 });
    expect(ribbon.startsWith("M0,")).toBe(true);
    expect(ribbon.endsWith(" Z")).toBe(true);
    expect(ribbon).not.toMatch(/NaN/);
    for (const fly of fireflies(17, 18)) {
      expect(fly.left).toBeGreaterThanOrEqual(0);
      expect(fly.left).toBeLessThanOrEqual(100);
      expect(fly.duration).toBeGreaterThan(0);
    }
  });
});
