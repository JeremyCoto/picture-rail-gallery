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
