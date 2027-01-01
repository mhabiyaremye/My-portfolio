import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("renders the portfolio and its main sections", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Habiyaremye Mustakim/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("aria-label", "Habiyaremye Mustakim");
  await expect(page.locator(".hero-name-first")).toHaveAttribute("data-echo", "HABIYAREMYE");
  await expect(page.locator(".hero-name-last")).toHaveAttribute("data-echo", "MUSTAKIM");

  for (const section of ["about", "capabilities", "work", "experience", "credentials", "contact"]) {
    await expect(page.locator(`#${section}`)).toBeAttached();
  }

  for (const project of [
    "Fleet Master Rwanda",
    "Nexbridge HelpDesk",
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

test("canonical and social metadata use the production portfolio URL", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://mustakim-dev-portfolio.netlify.app/",
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "website");
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    "https://mustakim-dev-portfolio.netlify.app/",
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Habiyaremye Mustakim/,
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
});

test("WebGL initialization failure keeps the static scene available", async ({ page }) => {
  await page.addInitScript(() => {
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value: function (contextId: string, ...args: unknown[]) {
        if (/^webgl/i.test(contextId)) return null;
        return Reflect.apply(originalGetContext, this, [contextId, ...args]);
      },
    });
  });

  await page.goto("/");
  const scene = page.locator(".experience-scene");
  await expect(scene).toHaveAttribute("data-webgl-state", "fallback");
  await expect(scene.locator(".scene-fallback")).toBeVisible();
  await expect(scene.locator("canvas")).toHaveCount(0);
});

test("low-power devices use a reduced 3D rendering profile", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", {
      configurable: true,
      value: 2,
    });
  });

  await page.goto("/");
  await expect(page.locator(".experience-scene")).toHaveAttribute("data-render-profile", "low-power");
});

test("WebGL context loss pauses rendering and context restoration resumes it", async ({ page }) => {
  await page.goto("/");
  const scene = page.locator(".experience-scene");
  await expect(scene.locator("canvas")).toBeAttached();

  const prevented = await scene.locator("canvas").evaluate((canvas) => {
    const event = new Event("webglcontextlost", { cancelable: true });
    canvas.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(prevented).toBe(true);
  await expect(scene).toHaveAttribute("data-webgl-state", "lost");

  await scene.locator("canvas").evaluate((canvas) => {
    canvas.dispatchEvent(new Event("webglcontextrestored"));
  });
  await expect(scene).toHaveAttribute("data-webgl-state", "ready");
});

test("Netlify static build and security headers are configured without SPA redirects", async () => {
  const config = await readFile(new URL("../netlify.toml", import.meta.url), "utf8");

  expect(config).toContain('command = "npm run build"');
  expect(config).toContain('publish = "dist"');
  expect(config).toContain('NODE_VERSION = "24"');
  expect(config).toContain('X-Content-Type-Options = "nosniff"');
  expect(config).toContain('X-Frame-Options = "DENY"');
  expect(config).toContain('Referrer-Policy = "strict-origin-when-cross-origin"');
  expect(config).toContain('Permissions-Policy = "camera=(), microphone=(), geolocation=()"');
  expect(config).toContain('for = "/_astro/*"');
  expect(config).not.toMatch(/^\s*\[\[redirects\]\]/m);
});

test("document landmarks and interactive links have accessible names", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

  const unnamedLinks = await page.locator("a").evaluateAll((links) =>
    links.filter((link) => {
      const label = link.getAttribute("aria-label") ?? link.textContent?.trim() ?? "";
      return label.length === 0;
    }).length,
  );
  expect(unnamedLinks).toBe(0);
});

test("mobile layout does not overflow horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator(".hero-name-art")).toBeVisible();
  const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(documentWidth).toBeLessThanOrEqual(390);

  await expect(page.locator(".hero-bottom")).not.toContainText("Selected work");
  await expect(page.locator(".experience-scene")).toBeHidden();
  await expect(page.locator(".scene-fallback")).toBeHidden();

  const menuToggle = page.locator(".primary-nav-menu > summary");
  await expect(menuToggle).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  await menuToggle.click();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();

  const brandBox = await page.locator(".brand-lockup").boundingBox();
  const navBox = await page.locator(".primary-nav-menu > summary").boundingBox();
  expect(brandBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  expect(brandBox!.x + brandBox!.width).toBeLessThanOrEqual(navBox!.x);
  expect(navBox!.x + navBox!.width).toBeLessThanOrEqual(390);
});

test("portfolio layout and navigation fit common mobile, tablet, and desktop widths", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/");

  for (const width of [320, 360, 390, 420, 520, 680, 768, 900, 901, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 844 });

    const layout = await page.evaluate(() => {
      const brand = document.querySelector(".brand-lockup")?.getBoundingClientRect();
      const menu = document.querySelector(".primary-nav-menu > summary")?.getBoundingClientRect();
      const navigation = document.querySelector(".primary-nav")?.getBoundingClientRect();
      return {
        viewportWidth: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        brandRight: brand ? brand.right : null,
        menuLeft: menu ? menu.left : null,
        menuRight: menu ? menu.right : null,
        menuVisible: !!menu && getComputedStyle(document.querySelector(".primary-nav-menu > summary")!).display !== "none",
        navigationVisible: !!navigation && getComputedStyle(document.querySelector(".primary-nav")!).display !== "none",
        navigationRight: navigation ? navigation.right : null,
      };
    });

    expect(layout.documentWidth, `document overflow at ${width}px`).toBeLessThanOrEqual(layout.viewportWidth);
    if (width <= 900) {
      expect(layout.menuVisible, `compact menu visibility at ${width}px`).toBe(true);
      expect(layout.navigationVisible, `compact navigation should start collapsed at ${width}px`).toBe(false);
      expect(layout.brandRight).not.toBeNull();
      expect(layout.menuLeft).not.toBeNull();
      expect(layout.brandRight!).toBeLessThanOrEqual(layout.menuLeft!);
      expect(layout.menuRight!).toBeLessThanOrEqual(width);
    } else {
      expect(layout.menuVisible, `desktop menu toggle should be hidden at ${width}px`).toBe(false);
      expect(layout.navigationVisible, `desktop navigation visibility at ${width}px`).toBe(true);
      expect(layout.navigationRight).not.toBeNull();
      expect(layout.navigationRight!).toBeLessThanOrEqual(width);
    }
  }
});

test("driving session persists and pauses safely when the scene is hidden", async ({ page }) => {
  await page.goto("/");
  const scene = page.locator(".experience-scene");

  await expect(scene).toHaveAttribute("data-driving-session", "ready", { timeout: 20_000 });
  await expect(scene).toHaveAttribute("data-driving-session-state", "running", { timeout: 10_000 });
  await expect(scene).toHaveAttribute("data-driving-session-wheels", "4");
  await expect(scene).toHaveAttribute("data-driving-session-generation", "1");
  await expect(scene).toHaveAttribute("data-driving-model", "ready", { timeout: 10_000 });
  await expect(scene).toHaveAttribute("data-driving-model-position", /^-?\d+\.\d{3},-?\d+\.\d{3},-?\d+\.\d{3}$/);
  await expect(scene).toHaveAttribute("data-driving-model-rotation", /^-?\d+\.\d{3},-?\d+\.\d{3},-?\d+\.\d{3},-?\d+\.\d{3}$/);

  await expect.poll(async () => Number(await scene.getAttribute("data-driving-session-steps"))).toBeGreaterThan(2);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-driving-session-state", "paused");
  const pausedSteps = Number(await scene.getAttribute("data-driving-session-steps"));
  await page.waitForTimeout(120);
  expect(Number(await scene.getAttribute("data-driving-session-steps"))).toBe(pausedSteps);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(scene).toHaveAttribute("data-driving-session-state", "running");
  await expect.poll(async () => Number(await scene.getAttribute("data-driving-session-steps"))).toBeGreaterThan(pausedSteps);
  await expect(scene).toHaveAttribute("data-driving-session-generation", "1");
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
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(request.url())) {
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


test("uses the full name with a custom typographic brand mark", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".site-header .brand-name")).toHaveText("Habiyaremye Mustakim");
  await expect(page.locator(".site-header .brand-symbol path")).toHaveAttribute("d", /M12 88V12/);
});

test("keeps education and credentials in their own section", async ({ page }) => {
  await page.goto("/");
  const credentials = page.locator("#credentials");
  await expect(credentials).toBeVisible();
  await expect(credentials).toContainText("University of Kigali");
  await expect(credentials).toContainText("Responsive Web Design");
  await expect(credentials).toContainText("IBM Data Analytics Essentials");
  await expect(credentials).toContainText("Microsoft 365: Cloud Basics, Pricing, Licensing & Support");
  await expect(credentials).toContainText("Computer Hardware and Maintenance");
  await expect(credentials).toContainText("Cornerstone Leadership Students Training");
  await expect(page.locator("#experience")).not.toContainText("The work behind the work");
});

test("shows verified project source links and does not invent links for unlinked work", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "View source on GitHub" }).nth(0))
    .toHaveAttribute("href", "https://github.com/mhabiyaremye/Fleet-Master-Rwanda");
  await expect(page.getByRole("link", { name: "View source on GitHub" }).nth(1))
    .toHaveAttribute("href", "https://github.com/mhabiyaremye/helpdesk-nexbridge");
  const jibu = page.locator(".project-card").filter({ has: page.getByRole("heading", { name: "Jibu Rwanda Quality Hub" }) });
  await expect(jibu.getByRole("link", { name: "View source on GitHub" }))
    .toHaveAttribute("href", "https://github.com/mhabiyaremye/OSDG-in-JIBU");
});

test("shows social profile icons only in the contact section", async ({ page }) => {
  await page.goto("/");
  const contact = page.locator("#contact");
  await expect(contact.getByRole("link", { name: "GitHub profile" })).toHaveAttribute("href", "https://github.com/mhabiyaremye");
  await expect(contact.getByRole("link", { name: "LinkedIn profile" })).toHaveAttribute("href", "https://www.linkedin.com/in/habiyaremye-mustakim-88b61622b/");
  await expect(contact.getByRole("link", { name: "WhatsApp" })).toHaveCount(0);
  await expect(contact.getByRole("link", { name: "Send email" })).toHaveAttribute("href", "mailto:mhabiyaremye22@gmail.com");
  await expect(page.locator(".site-footer a")).toHaveCount(0);
  await expect(page.locator(".site-footer")).toContainText("©");
  await expect(page.locator(".site-footer")).toContainText("Habiyaremye Mustakim");
});


test("contact form has required fields and Netlify Forms delivery markup", async ({ page }) => {
  await page.goto("/");
  const form = page.locator('form[name="contact"]');
  await expect(form).toHaveAttribute("method", "POST");
  await expect(form).toHaveAttribute("data-netlify", "true");
  await expect(form).toHaveAttribute("action", "/contact-success/");
  await expect(form.locator('input[name="form-name"]')).toHaveValue("contact");
  await expect(form.getByLabel("Your name")).toHaveAttribute("required", "");
  await expect(form.getByLabel("Email address")).toHaveAttribute("type", "email");
  await expect(form.getByLabel("What is this about?")).toHaveAttribute("required", "");
  await expect(form.getByLabel("Message")).toHaveAttribute("required", "");
  await expect(form.getByRole("button", { name: /Send message/ })).toBeVisible();
});

test("contact success page is excluded from search indexing", async ({ page }) => {
  await page.goto("/contact-success/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
});

test("contact success page is available as the form destination", async ({ page }) => {
  await page.goto("/contact-success/");
  await expect(page.getByRole("heading", { name: /Your message is on its way/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to the portfolio/i })).toHaveAttribute("href", "/#contact");
});


test("driving keyboard controls are scoped, responsive, and neutralize on release or blur", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

  // Typing elsewhere on the page must not steer the vehicle.
  await page.keyboard.down("w");
  await expect(section).toHaveAttribute("data-input-state", "neutral");

  const stage = page.getByTestId("driving-stage");
  await stage.focus();
  await page.keyboard.down("w");
  await expect(section).toHaveAttribute("data-input-state", "active");
  await page.keyboard.up("w");
  await expect(section).toHaveAttribute("data-input-state", "neutral");

  await page.keyboard.down("a");
  await expect(section).toHaveAttribute("data-input-state", "active");
  await page.locator("#driving-title").click();
  await expect(section).toHaveAttribute("data-input-state", "neutral");
});

test("driving pointer controls use press-and-hold and release safely", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

  const accelerate = page.getByRole("button", { name: "Accelerate" });
  await accelerate.scrollIntoViewIfNeeded();
  const bounds = await accelerate.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await expect(section).toHaveAttribute("data-input-state", "active");
  await page.mouse.up();
  await expect(section).toHaveAttribute("data-input-state", "neutral");

  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await expect(section).toHaveAttribute("data-input-state", "active");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(section).toHaveAttribute("data-input-state", "neutral");
  await page.mouse.up();
});

test("driving simulation pauses and neutralizes when the document is hidden", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

  const stage = page.getByTestId("driving-stage");
  await stage.focus();
  await page.keyboard.down("w");
  await expect(section).toHaveAttribute("data-input-state", "active");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(section).toHaveAttribute("data-session-state", "paused");
  await expect(section).toHaveAttribute("data-input-state", "neutral");

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: false });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(section).toHaveAttribute("data-session-state", "running");
});


test("driving simulation pauses offscreen and resumes the same session", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

  const stage = page.getByTestId("driving-stage");
  await stage.focus();
  await page.keyboard.down("w");
  await expect(section).toHaveAttribute("data-input-state", "active");

  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "paused");
  await expect(section).toHaveAttribute("data-input-state", "neutral");
  const pausedPosition = await section.getAttribute("data-position");
  expect(pausedPosition).not.toBeNull();
  await page.waitForTimeout(200);
  await expect(section).toHaveAttribute("data-position", pausedPosition!);

  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running");
  await expect(section).toHaveAttribute("data-input-state", "neutral");
});

test("driving experience exposes its bounded physics arena", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });
  await expect(section).toHaveAttribute("data-boundary-count", "4");
  await expect(section.locator(".driving-arena")).toBeAttached();
});


test("Rapier driving session collides with the bounded arena perimeter", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });
  await expect(section).toHaveAttribute("data-boundary-count", "4");

  const stage = page.getByTestId("driving-stage");
  await stage.focus();
  await page.keyboard.down("w");
  await expect.poll(async () => {
    const position = await section.getAttribute("data-position");
    return Math.abs(Number(position?.split(",")[0]));
  }, { timeout: 10_000 }).toBeGreaterThan(5);

  await page.waitForTimeout(2_000);
  await page.keyboard.up("w");
  const position = await section.getAttribute("data-position");
  const distanceFromStart = Math.abs(Number(position?.split(",")[0]));
  expect(distanceFromStart).toBeLessThan(13.5);

  await page.getByRole("button", { name: "Reset vehicle" }).click();
  await expect.poll(async () => {
    const resetPosition = await section.getAttribute("data-position");
    const [x, z] = (resetPosition ?? "0,0").split(",").map(Number);
    return Math.hypot(x ?? 0, z ?? 0);
  }).toBeLessThan(0.5);
  await expect.poll(async () => Number(await section.getAttribute("data-speed"))).toBeLessThan(0.5);
  await expect(section).toHaveAttribute("data-input-state", "neutral");
});

test("driving touch controls remain usable without mobile horizontal overflow", async ({ page }) => {
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const section = page.locator("#driving-experience");
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

    const measurements = await page.evaluate(() => {
      const controls = [...document.querySelectorAll<HTMLButtonElement>(".driving-control")];
      return {
        viewportWidth: document.documentElement.clientWidth,
        documentWidth: document.documentElement.scrollWidth,
        controls: controls.map((control) => {
          const rect = control.getBoundingClientRect();
          return { width: rect.width, height: rect.height, left: rect.left, right: rect.right };
        }),
      };
    });

    expect(measurements.documentWidth).toBeLessThanOrEqual(measurements.viewportWidth);
    expect(measurements.controls).toHaveLength(4);
    for (const control of measurements.controls) {
      expect(control.width).toBeGreaterThanOrEqual(44);
      expect(control.height).toBeGreaterThanOrEqual(44);
      expect(control.left).toBeGreaterThanOrEqual(0);
      expect(control.right).toBeLessThanOrEqual(width);
    }
  }
});

test("driving steering changes the vehicle path and braking reduces speed", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });
  const stage = page.getByTestId("driving-stage");
  const reset = page.getByRole("button", { name: "Reset vehicle" });
  await stage.focus();

  await page.keyboard.down("w");
  await page.waitForTimeout(1_200);
  await page.keyboard.up("w");
  const initialPosition = (await section.getAttribute("data-position"))!.split(",").map(Number);
  expect(Math.abs(initialPosition[0] ?? 0)).toBeGreaterThan(1);

  await reset.click();
  await stage.focus();
  await page.keyboard.down("w");
  await page.keyboard.down("d");
  await page.waitForTimeout(1_500);
  await page.keyboard.up("d");
  await page.keyboard.up("w");
  const steeredPosition = (await section.getAttribute("data-position"))!.split(",").map(Number);
  expect(Math.abs(steeredPosition[1] ?? 0)).toBeGreaterThan(0.2);

  await reset.click();
  await stage.focus();
  await page.keyboard.down("w");
  await page.waitForTimeout(1_200);
  await page.keyboard.up("w");
  const speedBeforeBraking = Number(await section.getAttribute("data-speed"));
  expect(speedBeforeBraking).toBeGreaterThan(1);

  await page.keyboard.down("s");
  await page.waitForTimeout(800);
  await page.keyboard.up("s");
  const speedAfterBraking = Number(await section.getAttribute("data-speed"));
  expect(speedAfterBraking).toBeLessThan(speedBeforeBraking * 0.75);
  await expect(section).toHaveAttribute("data-input-state", "neutral");
});



test("driving touch controls neutralize when a pointer is cancelled", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#driving-experience");
  await section.scrollIntoViewIfNeeded();
  await expect(section).toHaveAttribute("data-session-state", "running", { timeout: 20_000 });

  const accelerate = page.getByRole("button", { name: "Accelerate" });
  await accelerate.scrollIntoViewIfNeeded();
  const bounds = await accelerate.boundingBox();
  expect(bounds).not.toBeNull();
  await page.mouse.move(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2);
  await page.mouse.down();
  await expect(section).toHaveAttribute("data-input-state", "active");

  await page.evaluate(() => {
    window.dispatchEvent(new PointerEvent("pointercancel", {
      pointerId: 1,
      bubbles: true,
    }));
  });
  await expect(section).toHaveAttribute("data-input-state", "neutral");
  await expect(section).toHaveAttribute("data-session-state", "running");
  await page.mouse.up();
});
