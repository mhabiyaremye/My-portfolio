import { expect, test } from "@playwright/test";

test("renders the portfolio and its main sections", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Habiyaremye Mustakim/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Technology should feel",
  );

  for (const section of ["about", "capabilities", "work", "experience", "contact"]) {
    await expect(page.locator(`#${section}`)).toBeAttached();
  }

  for (const project of [
    "Fleet Master Rwanda",
    "Nexbridge HelpDesk",
    "BANANA Motorcycle Leasing",
    "Jibu Rwanda Quality Hub",
  ]) {
    await expect(page.getByRole("heading", { name: project })).toBeVisible();
  }
});

test("primary navigation moves to the selected section", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Selected work" }).click();

  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole("heading", { name: /working software/ })).toBeVisible();
});

test("skip navigation is the first keyboard stop", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
});

test("reduced-motion preference uses the static scene", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  await expect(page.locator(".scene-fallback--standalone")).toBeVisible();
});

test("mobile layout does not overflow horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(390);

  const sceneOpacity = await page.locator(".experience-scene").evaluate(
    (element) => Number(getComputedStyle(element).opacity),
  );
  expect(sceneOpacity).toBeLessThanOrEqual(0.15);
});

test("keeps page content available while the deferred 3D scene loads", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const scene = page.locator(".experience-scene");
  await expect(scene).toHaveAttribute("data-active-scene", "hero");
  await expect(scene.locator("canvas")).toBeAttached();

  await page.locator("#work").scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-active-scene", "work");
});

test("captures desktop and mobile visual review screenshots", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.screenshot({
    path: testInfo.outputPath("portfolio-desktop.png"),
    fullPage: true,
    animations: "disabled",
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("portfolio-mobile.png"),
    fullPage: true,
    animations: "disabled",
  });
});

test("muted and accent text tokens meet WCAG AA contrast on light surfaces", async ({ page }) => {
  await page.goto("/");

  const ratios = await page.evaluate(() => {
    const styles = getComputedStyle(document.documentElement);
    const colors = {
      muted: styles.getPropertyValue("--muted").trim(),
      olive: styles.getPropertyValue("--olive").trim(),
      terracotta: styles.getPropertyValue("--terracotta").trim(),
      paper: styles.getPropertyValue("--paper").trim(),
      paperDeep: styles.getPropertyValue("--paper-deep").trim(),
    };

    const luminance = (hex: string) => {
      const channels = hex.match(/[a-fA-F0-9]{2}/g)!.map((channel) => {
        const value = Number.parseInt(channel, 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
    };

    const contrast = (foreground: string, background: string) => {
      const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (values[0]! + 0.05) / (values[1]! + 0.05);
    };

    return {
      mutedPaper: contrast(colors.muted, colors.paper),
      mutedPaperDeep: contrast(colors.muted, colors.paperDeep),
      olivePaper: contrast(colors.olive, colors.paper),
      olivePaperDeep: contrast(colors.olive, colors.paperDeep),
      terracottaPaper: contrast(colors.terracotta, colors.paper),
      terracottaPaperDeep: contrast(colors.terracotta, colors.paperDeep),
    };
  });

  for (const ratio of Object.values(ratios)) {
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  }
});

test("does not request unused third-party font assets", async ({ page }) => {
  const externalFontRequests: string[] = [];
  page.on("request", (request) => {
    if (/fonts\\.googleapis\\.com|fonts\\.gstatic\\.com/.test(request.url())) {
      externalFontRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(externalFontRequests).toEqual([]);
});

test("skip link and scene are separate markup elements", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeVisible();
  await expect(page.locator(".experience-scene")).toBeAttached();
  await expect(page.locator("body")).not.toContainText(String.raw`\\n  `);
});
