import { test, expect } from "@playwright/test";

const appearance = (page) => page.locator("#topbar .appearance-trigger");
const frameTheme = (frame) => frame.locator("html");

async function expectHomeTheme(page, theme) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  const canvas = theme === "dark" ? "rgb(9, 9, 9)" : "rgb(246, 246, 250)";
  for (const selector of [
    "#topbar .market-header", ".home-hero", ".home-case-panel",
    ".home-rail-wide", ".home-components", ".home-paths",
  ]) {
    await expect(page.locator(selector)).toHaveCSS("background-color", canvas);
  }
  await expect(page.locator(`#topbar .brand-${theme}`)).toBeVisible();
}

test("Home switches in place and remembers the manual theme across reloads", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("#home?lang=en");
  const input = page.locator(".home-search input");
  await input.fill("Cut");
  for (const mode of ["light", "dark"]) {
    await appearance(page).click();
    await expect(appearance(page)).toHaveAttribute("data-mode", mode);
    await expectHomeTheme(page, mode);
    await expect(input).toHaveValue("Cut");
  }
  await page.reload();
  await expectHomeTheme(page, "dark");
  await appearance(page).click();
  await expect(appearance(page)).toHaveAttribute("data-mode", "system");
  await expectHomeTheme(page, "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expectHomeTheme(page, "dark");
});

test("Home and catalog navigation follow the system theme on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const palettes = {
    light: { canvas: "rgb(245, 245, 245)", action: "rgb(60, 60, 60)", panel: "rgb(255, 255, 255)" },
    dark: { canvas: "rgb(20, 20, 20)", action: "rgb(237, 237, 237)", panel: "rgb(30, 30, 30)" },
  };

  for (const colorScheme of ["light", "dark"]) {
    const { canvas, action, panel } = palettes[colorScheme];
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("#home?lang=zh-CN");
    await expectHomeTheme(page, colorScheme);
    const homeAction = colorScheme === "dark" ? "rgb(255, 255, 255)" : "rgb(32, 32, 51)";
    for (const view of ["home", "library", "designs", "prompts"]) {
      const link = page.locator(`.market-navigation [data-primary-view="${view}"]`);
      if (view !== "home") await link.click();
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(link).toHaveCSS("color", view === "home" ? homeAction : action);
      if (view !== "home") await expect(page.locator("#topbar .market-header")).toHaveCSS("background-color", canvas);
      if (view === "library") {
        await expect(page.locator(".library-intro .market-search")).toHaveCSS("background-color", panel);
        await page.locator("[data-advanced-filters]").click();
        await expect(page.locator('.gallery-choice-strip [aria-pressed="true"]')).toHaveCSS("color", action);
      }
      if (view === "designs") await expect(page.locator(".exhibit-gallery")).toHaveCSS("background-color", panel);
    }
  }
});

test("Navigation stays readable and pinned without moving content", async ({
  page,
}) => {
  for (const width of [2560, 1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("#library?lang=en");
    // Each viewport starts a fresh session; returning to a visited section
    // deliberately restores its saved scroll (covered separately).
    await page.reload();
    const topbar = page.locator("#topbar");
    const header = page.locator(".market-header");
    const card = page.locator(".asset-card").first();
    const documentTop = () =>
      card.evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const before = await documentTop();
    const headerWidth = (await header.boundingBox()).width;
    await page.evaluate(() => scrollTo(0, 600));
    await expect(topbar).toHaveClass("is-compact");
    await expect
      .poll(() => header.evaluate((el) => el.getBoundingClientRect().width))
      .toBe(headerWidth);
    expect(await documentTop()).toBeCloseTo(before, 0);
    await expect(page.locator(".market-navigation")).toBeVisible();
    await expect(page.locator(".more-nav-trigger")).toBeVisible();
    for (const link of await page.locator(".market-navigation a").all()) {
      const box = await link.boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThan(width);
      const label = await link.locator(".nav-label").boundingBox();
      expect(label.x).toBeGreaterThanOrEqual(box.x);
      expect(label.x + label.width).toBeLessThanOrEqual(box.x + box.width + 1);
    }
    await page.evaluate(() => scrollTo(0, 1200));
    await expect.poll(async () => (await header.boundingBox()).y).toBe(0);
    const beforeMenuScroll = await page.evaluate(() => scrollY);
    await page.locator("#site-locale").click();
    await expect.poll(async () => (await header.boundingBox()).y).toBe(0);
    expect(await page.evaluate(() => scrollY)).toBe(beforeMenuScroll);
    await expect(
      page.getByRole("option", { name: "English", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(page.locator("#site-locale")).toBeFocused();
    await page.locator(".market-navigation [data-primary-view=library]").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#library/);
    await expect(topbar).toHaveClass("is-compact");
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBe(beforeMenuScroll);
    await page.evaluate(() => scrollTo(0, 600));
    await expect(topbar).toHaveClass("is-compact");
    await page.evaluate(() => scrollTo(0, 0));
    await expect(topbar).not.toHaveClass("is-compact");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(
    await page
      .locator(".market-header")
      .evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration)),
  ).toBeLessThan(0.001);
});

test("Language picker shows the locale and keeps the pending home search", async ({ page }) => {
  for (const [width, colorScheme] of [[320, "dark"], [1440, "light"]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("#home?lang=zh-CN");
    const input = page.locator(".home-search input");
    const trigger = page.locator("#site-locale");
    await input.fill("Cut Room");
    await expect(trigger).toHaveText("中文");
    await expect(trigger).toHaveAccessibleName(/语言.*中文/);
    expect((await trigger.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await trigger.click();
    const popup = page.locator(".language-content");
    await expect(popup).toBeVisible();
    const box = await popup.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await expect(popup.locator('[data-state="checked"]')).toHaveAccessibleName("中文");
    await popup.getByRole("option", { name: "English", exact: true }).click();
    await expect(trigger).toHaveText("EN");
    await expect(trigger).toHaveAccessibleName(/Language.*English/);
    await expect(trigger).toBeFocused();
    await expect(input).toHaveValue("Cut Room");
    await input.focus();
    await expect(page.locator(".home-matches")).toContainText("Cut Room");
    await input.press("Enter");
    await expect(page).toHaveURL(/#component\/dawnui-shred-to-delete.*lang=en/);
  }
});

test("Language picker supports keyboard selection, focus restoration and persistence", async ({
  page,
}) => {
  await page.goto("#explore?lang=en&category=buttons");
  const trigger = page.locator("#site-locale");
  await trigger.focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".language-content")).toBeVisible();
  await expect(
    page.getByRole("option", { name: "English", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("option", { name: "中文", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(page).toHaveURL(/category=buttons/);
  await expect(page.locator(".language-content")).toHaveCount(0);
  // Locale rendering replaces the old trigger. Focus must follow the new one.
  await expect(page.locator("#site-locale")).toBeFocused();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.goto("#discover");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
});

test("Live card follows system and cycle changes without reloading or clearing input", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("#explore?lang=en&q=Border%20Beam");
  const card = page.locator('[data-resource="component:magicui-border-beam"]');
  await card.scrollIntoViewIfNeeded();
  await card.locator("[data-start-preview]").click();
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  const frame = card.frameLocator("iframe");
  await expect(frameTheme(frame)).toHaveClass(/dark/);
  const email = frame.getByRole("textbox").first();
  await email.fill("theme-check@example.com");
  const src = await card.locator("iframe").getAttribute("src");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(frameTheme(frame)).not.toHaveClass(/dark/);
  await expect(email).toHaveValue("theme-check@example.com");
  await appearance(page).click();
  await expect(appearance(page)).toHaveAttribute("data-mode", "light");
  await appearance(page).click();
  await expect(appearance(page)).toHaveAttribute("data-mode", "dark");
  await expect(frameTheme(frame)).toHaveClass(/dark/);
  await expect(email).toHaveValue("theme-check@example.com");
  await expect(card.locator("iframe")).toHaveAttribute("src", src);
  await appearance(page).click();
  await expect(appearance(page)).toHaveAttribute("data-mode", "system");
  await expect(frameTheme(frame)).not.toHaveClass(/dark/);
});

test("Viewer theme defaults to shell, permits local changes and resynchronizes on the next shell change", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  for (const resource of [
    "component/magicui-shimmer-button",
    "component/antd-table",
    "page/shadcn-admin-dashboard",
  ]) {
    await page.goto(`#${resource}?lang=en`);
    const frame = page.frameLocator("#case-preview");
    await expect(frameTheme(frame)).toHaveClass(/dark/);
    await page.locator("[data-preview-theme]").click();
    await expect(frameTheme(frame)).not.toHaveClass(/dark/);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const source = await page.locator("#case-preview").getAttribute("src");
    await appearance(page).click(); // system -> light
    await appearance(page).click(); // light -> dark
    await expect(frameTheme(frame)).toHaveClass(/dark/);
    await expect(page.locator("#case-preview")).toHaveAttribute("src", source);
    await expect(page).not.toHaveURL(/[?&]theme=/);
    await expect(page.locator("#standalone")).toHaveAttribute(
      "href",
      /theme=dark/,
    );
    await appearance(page).click(); // dark -> system
  }
  await page.goto("#component/magicui-shimmer-button?lang=en&theme=light");
  await expect(frameTheme(page.frameLocator("#case-preview"))).not.toHaveClass(
    /dark/,
  );
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(frameTheme(page.frameLocator("#case-preview"))).toHaveClass(
    /dark/,
  );
});

test("A native demo theme choice remains usable after a same-color shell mode change", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("#page/shadcn-admin-dashboard?lang=en");
  const frame = page.frameLocator("#case-preview");
  await expect(frame.locator("html")).toHaveClass(/dark/);
  await appearance(page).click(); // system -> light
  await expect(frame.locator("html")).not.toHaveClass(/dark/);
  await appearance(page).click(); // light -> dark
  await expect(frame.locator("html")).toHaveClass(/dark/);
  await appearance(page).click(); // dark -> system, still dark
  await frame
    .getByRole("button", { name: "Toggle theme", exact: true })
    .click();
  await frame.getByRole("menuitem", { name: "Light", exact: true }).click();
  await expect(frame.locator("html")).not.toHaveClass(/dark/);
  await expect(page).toHaveURL(/theme=light/);
  await expect(page.locator("#standalone")).toHaveAttribute(
    "href",
    /theme=light/,
  );
  await page.locator("[data-preview-theme]").click();
  await expect(frame.locator("html")).toHaveClass(/dark/);
});

test("Touch users can operate compact navigation and dismiss the language picker", async ({
  browser, browserName, baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 375, height: 900 },
    hasTouch: true,
    isMobile: browserName !== "firefox",
    colorScheme: "dark",
  });
  const page = await context.newPage();
  await page.goto("#explore?lang=zh-CN");
  await page.evaluate(() => scrollTo(0, 600));
  await expect(page.locator("#topbar")).toHaveClass("is-compact");
  await page.locator("#site-locale").tap();
  await page.getByRole("option", { name: "English", exact: true }).tap();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("#topbar")).toHaveClass("is-compact");
  await appearance(page).tap();
  await expect(appearance(page)).toHaveAttribute("data-mode", "light");
  await page.locator("#site-locale").tap();
  await page.touchscreen.tap(20, 500);
  await expect(page.locator(".language-content")).toHaveCount(0);
  await page.locator(".saved-shortcut").tap();
  await expect(page).toHaveURL(/#favorites/);
  await context.close();
});
