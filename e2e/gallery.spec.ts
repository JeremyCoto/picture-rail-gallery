import { expect, test } from "@playwright/test";

const FRAME_COUNT = 8;

test.describe("Picture Rail Gallery", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-slot="picture-rail-gallery"]')).toBeVisible();
  });

  test("renders all 8 frames on the rail", async ({ page }) => {
    const gallery = page.locator('[data-slot="picture-rail-gallery"]');

    await expect(gallery).toHaveAttribute("data-mode", "rail");
    await expect(page.locator("[data-frame]")).toHaveCount(FRAME_COUNT);
  });

  test("hovering a print lights it and updates the caption", async ({ page }) => {
    const frame = page.locator('[data-frame="3"]');
    const box = await frame.boundingBox();
    if (!box) throw new Error("Frame 3 has no bounding box");

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

    await expect(frame).toHaveAttribute("data-lit", "true");
    await expect(page.locator('[data-frame][data-lit]')).toHaveCount(1);
    await expect(page.locator('[aria-live="polite"]')).toContainText("Rain Study No. 4");
  });

  test("focusing a print lights it", async ({ page }) => {
    const frame = page.locator('[data-frame="5"]');

    await frame.focus();

    await expect(frame).toHaveAttribute("data-lit", "true");
    await expect(page.locator('[aria-live="polite"]')).toContainText("Concrete Choir");
  });

  test("Enter opens the detail, Front/Back toggle and Escape restores focus", async ({ page }) => {
    const frame = page.locator('[data-frame="2"]');
    await frame.focus();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Dune Field" })).toBeVisible();

    const front = dialog.getByRole("button", { name: "Front", exact: true });
    const back = dialog.getByRole("button", { name: "Back", exact: true });
    await expect(front).toHaveAttribute("aria-pressed", "true");
    await expect(back).toHaveAttribute("aria-pressed", "false");

    await back.click();
    await expect(back).toHaveAttribute("aria-pressed", "true");
    await expect(front).toHaveAttribute("aria-pressed", "false");
    await expect(dialog.locator("[data-back-label]")).toContainText("Gallery label");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(frame).toBeFocused();
  });

  test("arrow keys, Home and End move along the rail", async ({ page }) => {
    await page.locator('[data-frame="0"]').focus();

    await page.keyboard.press("ArrowRight");
    await expect(page.locator('[data-frame="1"]')).toBeFocused();

    await page.keyboard.press("End");
    await expect(page.locator(`[data-frame="${FRAME_COUNT - 1}"]`)).toBeFocused();

    await page.keyboard.press("Home");
    await expect(page.locator('[data-frame="0"]')).toBeFocused();
  });
});

test.describe("Theme toggle", () => {
  test("switches to dark mode and remembers it after a reload", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveClass(/\blight\b/);

    await page.getByRole("button", { name: "Toggle dark mode" }).click();
    await expect(html).toHaveClass(/\bdark\b/);

    await page.reload();
    await expect(html).toHaveClass(/\bdark\b/);

    await page.getByRole("button", { name: "Toggle dark mode" }).click();
    await expect(html).toHaveClass(/\blight\b/);
  });
});

test.describe("Gallery ambience", () => {
  test("wall finish and after-hours mode apply and survive a reload", async ({ page }) => {
    await page.goto("/");
    const room = page.locator("[data-gallery-room]");
    await expect(room).toHaveAttribute("data-wall", "gallery");

    await page.getByRole("radio", { name: "Concrete" }).click();
    await expect(room).toHaveAttribute("data-wall", "concrete");
    await expect(page.getByRole("radio", { name: "Concrete" })).toHaveAttribute("aria-checked", "true");

    await page.keyboard.press("ArrowRight");
    await expect(room).toHaveAttribute("data-wall", "brick");
    await expect(page.getByRole("radio", { name: "Brick" })).toBeFocused();

    const night = page.getByRole("button", { name: "After hours" });
    await night.click();
    await expect(night).toHaveAttribute("aria-pressed", "true");
    await expect(room).toHaveClass(/\bdark\b/);

    await page.reload();
    await expect(room).toHaveAttribute("data-wall", "brick");
    await expect(room).toHaveClass(/\bdark\b/);
    // El componente sigue funcionando dentro de la sala.
    await expect(page.locator("[data-frame]")).toHaveCount(8);
  });
});

test.describe("Gallery walls", () => {
  test("every wall renders without console or hydration errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    const room = page.locator("[data-gallery-room]");
    for (const wall of ["Plaster", "Concrete", "Brick", "Wood", "Vista", "Gallery"]) {
      await page.getByRole("radio", { name: wall }).click();
      await expect(room).toHaveAttribute("data-wall", wall.toLowerCase());
    }
    await page.getByRole("radio", { name: "Vista" }).click();
    await expect(page.locator("[data-vista]")).toBeVisible();
    await page.getByRole("button", { name: "After hours" }).click();
    await expect(room).toHaveClass(/\bdark\b/);
    expect(errors).toEqual([]);
  });

  test("the opened print sits on the chosen wall, and the plain wall keeps the original veil", async ({ page }) => {
    await page.goto("/");
    const rail = page.locator('[data-slot="picture-rail-gallery"]');
    const veil = page.locator('[role="dialog"] > [aria-hidden="true"]').first();

    // Pared original: velo casi opaco, el riel sigue visible detrás (paridad con el componente).
    await page.locator('[data-frame="2"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(rail).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    // Vista: el riel se desvanece y el velo se vuelve cristal fino sobre el paisaje.
    await page.getByRole("radio", { name: "Vista" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-gallery-wall", "vista");
    await page.locator('[data-frame="2"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(rail).toHaveCSS("opacity", "0");
    const alpha = await veil.evaluate((node) => {
      const probe = document.createElement("canvas").getContext("2d");
      if (!probe) return 1;
      probe.fillStyle = getComputedStyle(node).backgroundColor;
      probe.fillRect(0, 0, 1, 1);
      return (probe.getImageData(0, 0, 1, 1).data[3] ?? 255) / 255;
    });
    expect(alpha).toBeLessThan(0.3);

    // Regreso sin corte: el riel ya es visible mientras el cuadro sigue volando hacia su sitio.
    await page.waitForTimeout(800);
    const returning = await page.evaluate(async () => {
      const rail = document.querySelector('[data-slot="picture-rail-gallery"]');
      const veilNode = document.querySelector<HTMLElement>('[role="dialog"] > [aria-hidden="true"]');
      if (!rail || !veilNode) return null;
      veilNode.click();
      // Opacidad más alta que alcanza el riel antes de que el diálogo (y su cuadro en vuelo) se desmonte.
      let peak = 0;
      await new Promise<void>((resolve) => {
        const sample = () => {
          if (!document.querySelector('[role="dialog"]')) return resolve();
          peak = Math.max(peak, Number(getComputedStyle(rail).opacity));
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      return peak;
    });
    expect(returning).toBeGreaterThan(0.9);
    await expect(page.getByRole("dialog")).toBeHidden();
    await page.locator('[data-frame="2"]').focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();

    // After hours: la ficha del cuadro toma los tokens oscuros aunque el tema global sea claro.
    await page.keyboard.press("Escape");
    await expect(rail).toHaveCSS("opacity", "1");
    await page.getByRole("button", { name: "After hours" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-gallery-night", "");
    await page.locator('[data-frame="2"]').focus();
    await page.keyboard.press("Enter");
    const heading = page.getByRole("dialog").getByRole("heading", { name: "Dune Field" });
    await expect(heading).toHaveCSS("color", /oklch\(0\.985|rgb\(250, 250, 250\)|lab\(98/);
  });
});

test.describe("Instant controls", () => {
  test("rapid clicks on theme, walls and lights all apply, without freezing or shifting targets", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("crash", () => errors.push("renderer crashed"));
    await page.goto("/");
    const room = page.locator("[data-gallery-room]");
    // Medir con el panel ya asentado (tiene una entrada animada).
    await page.locator("[data-ambience-dock]").evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
    const controls = {
      theme: page.getByRole("button", { name: "Toggle dark mode" }),
      lights: page.getByRole("button", { name: "After hours" }),
      plaster: page.getByRole("radio", { name: "Plaster" }),
      concrete: page.getByRole("radio", { name: "Concrete" }),
      brick: page.getByRole("radio", { name: "Brick" }),
    };
    const centre = async (control: (typeof controls)[keyof typeof controls]) => {
      const box = await control.boundingBox();
      if (!box) throw new Error("control not visible");
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    };
    const points = {
      theme: await centre(controls.theme),
      lights: await centre(controls.lights),
      plaster: await centre(controls.plaster),
      concrete: await centre(controls.concrete),
      brick: await centre(controls.brick),
    };
    // Clics a 40 ms: cada uno cae en plena transición del anterior.
    for (const name of ["theme", "plaster", "theme", "concrete", "lights", "theme", "brick"] as const) {
      await page.mouse.click(points[name].x, points[name].y);
      await page.waitForTimeout(40);
    }
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);
    await expect(room).toHaveAttribute("data-wall", "brick");
    await expect(room).toHaveAttribute("data-night", "true");
    // Los círculos no se desplazan aunque cambie el nombre de la pared.
    expect(await centre(controls.plaster)).toEqual(points.plaster);
    expect(errors).toEqual([]);
  });
});

test.describe("Picture Rail Gallery on mobile", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("switches to the carousel with one dot per print", async ({ page }) => {
    await page.goto("/");

    await expect(page.locator('[data-slot="picture-rail-gallery"]')).toHaveAttribute("data-mode", "carousel");
    const dots = page.locator("button[aria-current]");
    await expect(dots).toHaveCount(FRAME_COUNT);
    await expect(page.locator('button[aria-current="true"]')).toHaveCount(1);

    await dots.nth(4).click();
    await expect(dots.nth(4)).toHaveAttribute("aria-current", "true");
    await expect(page.locator('[aria-live="polite"]')).toContainText("Still Lake");
  });

  test("the ambience dock fits beside the theme toggle", async ({ page }) => {
    await page.goto("/");
    const dock = await page.locator("[data-ambience-dock]").boundingBox();
    const toggle = await page.getByRole("button", { name: "Toggle dark mode" }).boundingBox();
    expect(dock).not.toBeNull();
    expect(toggle).not.toBeNull();
    if (!dock || !toggle) return;
    expect(dock.x).toBeGreaterThanOrEqual(0);
    expect(dock.x + dock.width).toBeLessThan(toggle.x - 8);
  });
});
