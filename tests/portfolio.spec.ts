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
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Selected work" }).click();

  await expect(page).toHaveURL(/#work$/);
  await expect(page.getByRole("heading", { name: /working software/ })).toBeVisible();
});

test("skip navigation is the first keyboard stop", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");

  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await skipLink.click();
  await expect(page.getByRole("main")).toBeFocused();
  await expect(page).toHaveURL(/#top$/);
});

test("compact navigation can be opened and followed entirely by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const menuToggle = page.locator(".primary-nav-menu > summary");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await expect(navigation).toBeHidden();

  await menuToggle.focus();
  await page.keyboard.press("Enter");
  await expect(navigation).toBeVisible();

  await page.keyboard.press("Tab");
  const firstLink = navigation.getByRole("link", { name: "About" });
  await expect(firstLink).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator("#about")).toBeInViewport();
});

test("compact navigation toggle has a visible keyboard focus indicator", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".primary-nav-menu > summary");
  await toggle.focus();
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-style", "solid");
  await expect(toggle).toHaveCSS("outline-width", "2px");
});

test("new-tab external links explicitly prevent opener access", async ({ page }) => {
  await page.goto("/");
  const externalLinks = page.locator('a[target="_blank"]');
  const count = await externalLinks.count();
  expect(count).toBeGreaterThan(0);
  for (let index = 0; index < count; index++) {
    const rel = (await externalLinks.nth(index).getAttribute("rel") ?? "").split(/\s+/);
    expect(rel).toContain("noopener");
    expect(rel).toContain("noreferrer");
  }
});

test("reduced-motion preference keeps journey navigation usable without motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Portfolio journey" })).toBeVisible();
  const duration = await page.locator(".journey-car").evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(Number.parseFloat(duration)).toBeLessThan(0.01);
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
  await expect(page.getByRole("navigation", { name: "Portfolio journey" })).toBeVisible();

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

  for (const width of [320, 360, 390, 420, 520, 680, 768, 900, 901, 1024, 1280, 1440, 1600, 1920, 2560, 3840]) {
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
  const whatsapp = contact.getByRole("link", { name: "WhatsApp" });
  await expect(whatsapp).toHaveAttribute("href", "https://wa.me/250780602555");
  await expect(whatsapp).toHaveAttribute("target", "_blank");
  await expect(whatsapp).toHaveAttribute("rel", "noopener noreferrer");
  await expect(contact.getByRole("link", { name: "Send email" })).toHaveAttribute("href", "mailto:mhabiyaremye22@gmail.com");
  await expect(page.locator(".site-footer a")).toHaveCount(0);
  await expect(page.locator(".site-footer")).toContainText("©");
  await expect(page.locator(".site-footer")).toContainText("Habiyaremye Mustakim");
});

test("contact links stay within the viewport on mobile, tablet and desktop", async ({ page }) => {
  for (const width of [320, 360, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const socials = page.locator(".contact-socials");
    const dimensions = await socials.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return {
        left: bounds.left,
        right: bounds.right,
        viewport: document.documentElement.clientWidth,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        links: [...element.querySelectorAll("a")].map((link) => {
          const linkBounds = link.getBoundingClientRect();
          return { left: linkBounds.left, right: linkBounds.right };
        }),
      };
    });
    expect(dimensions.left, `contact links start outside viewport at ${width}px`).toBeGreaterThanOrEqual(0);
    expect(dimensions.right, `contact links end outside viewport at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
    expect(dimensions.scrollWidth, `contact links overflow their container at ${width}px`).toBeLessThanOrEqual(dimensions.clientWidth);
    for (const link of dimensions.links) {
      expect(link.left, `a contact link starts outside viewport at ${width}px`).toBeGreaterThanOrEqual(0);
      expect(link.right, `a contact link ends outside viewport at ${width}px`).toBeLessThanOrEqual(dimensions.viewport);
    }
  }
});

test("contact form has required fields and Netlify Forms delivery markup", async ({ page }) => {
  await page.goto("/");
  const form = page.locator('form[name="contact"]');
  await expect(form).toHaveAttribute("method", "POST");
  await expect(form).toHaveAttribute("data-netlify", "true");
  await expect(form).toHaveAttribute("action", "/contact-success/");
  await expect(form.locator('input[name="form-name"]')).toHaveValue("contact");
  await expect(form.getByLabel("Your name")).toHaveAttribute("required", "");
  await expect(form.getByLabel("Your name")).toHaveAttribute("maxlength", "120");
  await expect(form.getByLabel("Email address")).toHaveAttribute("type", "email");
  await expect(form.getByLabel("Email address")).toHaveAttribute("maxlength", "254");
  await expect(form.getByLabel("What is this about?")).toHaveAttribute("required", "");
  await expect(form.getByLabel("What is this about?")).toHaveAttribute("maxlength", "160");
  await expect(form.getByLabel("Message")).toHaveAttribute("required", "");
  await expect(form.getByLabel("Message")).toHaveAttribute("maxlength", "5000");
  const submitButton = form.getByRole("button", { name: /Send message/ });
  await expect(submitButton).toBeVisible();
  await form.getByLabel("Message").focus();
  await page.keyboard.press("Tab");
  await expect(submitButton).toBeFocused();
  await expect(submitButton).toHaveCSS("outline-style", "solid");
});

test("contact success page is excluded from search indexing", async ({ page }) => {
  await page.goto("/contact-success/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://mustakim-dev-portfolio.netlify.app/contact-success/",
  );
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
});

test("contact success page is available as the form destination", async ({ page }) => {
  await page.goto("/contact-success/");
  await expect(page.getByRole("heading", { name: /Your message is on its way/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /Back to the portfolio/i })).toHaveAttribute("href", "/#contact");
});

test("portfolio journey markers link to every main content section", async ({ page }) => {
  await page.goto("/");
  const journey = page.getByRole("navigation", { name: "Portfolio journey" });
  for (const section of ["about", "capabilities", "work", "experience", "credentials", "contact"]) {
    await expect(journey.locator('a[href="#' + section + '"]')).toHaveCount(1);
  }
  await expect(page.locator("#driving-experience")).toHaveCount(0);
  await expect(page.locator(".driving-section")).toHaveCount(0);
  await expect(page.locator(".journey-car svg")).toBeAttached();
  const signposts = journey.locator(".journey-obstacle svg");
  await expect(signposts).toHaveCount(6);
  await expect(journey.locator(".journey-obstacle")).toHaveCount(6);
});

test("journey links navigate to content and the scroll indicator advances", async ({ page }) => {
  await page.goto("/");
  const journey = page.getByRole("navigation", { name: "Portfolio journey" });
  await journey.locator('a[href="#work"]').click();
  await expect(page).toHaveURL(/#work$/);
  await expect(page.locator("#work")).toBeInViewport();
  const progress = await page.locator(".portfolio-journey").evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).getPropertyValue("--journey-progress")) || 0
  );
  expect(progress).toBeGreaterThan(0);
});

test("contact confirmation page remains usable across narrow and wide screens", async ({ page }) => {
  for (const width of [320, 360, 390, 520, 680, 768, 900, 1024, 1280, 1440, 1920, 2560, 3840]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact-success/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
    }));
    expect(dimensions.document, "contact confirmation overflow at " + width + "px").toBeLessThanOrEqual(dimensions.viewport);
    await expect(page.getByRole("heading", { name: /Your message is on its way/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Back to the portfolio/i })).toHaveAttribute("href", "/#contact");
  }
});


test("journey obstacles remain visible and usable across screen widths", async ({ page }) => {
  for (const width of [320, 360, 390, 520, 680, 768, 900, 1024, 1280, 1440, 1920, 2560, 3840]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const journey = page.getByRole("navigation", { name: "Portfolio journey" });
    await expect(journey).toBeVisible();
    const links = await journey.locator("a").evaluateAll((elements) => elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, width: rect.width, height: rect.height };
    }));
    expect(links).toHaveLength(6);
    for (const link of links) {
      expect(link.width).toBeGreaterThan(0);
      expect(link.height).toBeGreaterThan(0);
      expect(link.left).toBeGreaterThanOrEqual(0);
      expect(link.right).toBeLessThanOrEqual(width);
    }
  }
});


test("portfolio sections unfold as visitors reach each journey destination", async ({ page }) => {
  await page.goto("/");
  for (const section of ["about", "capabilities", "work", "experience", "credentials", "contact"]) {
    const destination = page.locator("#" + section);
    await destination.scrollIntoViewIfNeeded();
    await expect(destination).toHaveClass(/journey-is-visible/);
  }
});

test("journey section reveals respect reduced-motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const destination = page.locator("#about");
  await destination.scrollIntoViewIfNeeded();
  await expect(destination).toHaveClass(/journey-is-visible/);
  const animationName = await destination.evaluate((element) => getComputedStyle(element).animationName);
  expect(animationName).toBe("none");
});


test("journey car stays aligned with the road endpoints on desktop and mobile", async ({ page }) => {
  const endpointDistance = (axis: "vertical" | "horizontal", endpoint: "start" | "end") =>
    page.evaluate(({ axis, endpoint }) => {
      const road = document.querySelector(".journey-road")!.getBoundingClientRect();
      const car = document.querySelector(".journey-car")!.getBoundingClientRect();
      const carPosition = axis === "vertical" ? car.top + car.height / 2 : car.left + car.width / 2;
      const roadPosition = axis === "vertical"
        ? (endpoint === "start" ? road.top : road.bottom)
        : (endpoint === "start" ? road.left : road.right);
      return Math.abs(carPosition - roadPosition);
    }, { axis, endpoint });

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect.poll(() => endpointDistance("vertical", "start")).toBeLessThan(3);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => endpointDistance("vertical", "end")).toBeLessThan(3);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect.poll(() => endpointDistance("horizontal", "start")).toBeLessThan(3);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => endpointDistance("horizontal", "end")).toBeLessThan(3);
});

test("publishes valid Person structured data for the portfolio owner", async ({ page }) => {
  await page.goto("/");
  const structuredData = await page.locator('script[type="application/ld+json"]').textContent();
  expect(structuredData).not.toBeNull();
  const person = JSON.parse(structuredData!);
  expect(person["@context"]).toBe("https://schema.org");
  expect(person["@type"]).toBe("Person");
  expect(person.name).toBe("Habiyaremye Mustakim");
  expect(person.jobTitle).toBe("IT Support Technician & Software Developer");
  expect(person.url).toBe("https://mustakim-dev-portfolio.netlify.app/");
  expect(person.address.addressLocality).toBe("Kigali");
  expect(person.address.addressCountry).toBe("RW");
  expect(person.sameAs).toContain("https://github.com/mhabiyaremye");
  expect(person.sameAs).toContain("https://www.linkedin.com/in/habiyaremye-mustakim-88b61622b/");
});

test("publishes a sitemap containing only the indexable portfolio homepage", async () => {
  const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
  expect(sitemap).toContain("<urlset");
  expect(sitemap).toContain("<loc>https://mustakim-dev-portfolio.netlify.app/</loc>");
  expect(sitemap).not.toContain("contact-success");
});

test("robots.txt allows crawling and advertises the sitemap", async () => {
  const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");
  expect(robots).toContain("User-agent: *");
  expect(robots).toContain("Allow: /");
  expect(robots).toContain("https://mustakim-dev-portfolio.netlify.app/sitemap.xml");
});
