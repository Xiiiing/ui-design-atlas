import { test, expect } from "@playwright/test";
import { openClassification } from "./navigation.mjs";

test("Phone gallery shows component cards and runs a trial within its preview", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("#home?lang=zh-CN");
  await expect(page.locator(".home-trials .wall-demo")).toHaveCount(24);
  await page.getByRole("searchbox", { name: "搜索组件" }).press("Enter");
  await expect(page.locator(".component-row")).toHaveCount(12);
  await page.evaluate(() => document.fonts.ready);
  const filters = page.locator("[data-advanced-filters]");
  await expect(page.locator(".gallery-choice-strip")).toBeHidden();
  await filters.click();
  const choices = page.locator("[data-gallery-choice]");
  const sizes = await choices.evaluateAll((buttons) =>
    buttons.map((button) => {
      const { top, left, right, height } = button.getBoundingClientRect();
      return { top, left, right, height };
    }),
  );
  expect(sizes).toHaveLength(6);
  expect(new Set(sizes.slice(0, 3).map(({ top }) => top)).size).toBe(1);
  expect(new Set(sizes.slice(3).map(({ top }) => top)).size).toBe(1);
  expect(sizes[3].top).toBeGreaterThan(sizes[0].top);
  expect(
    sizes.every(
      ({ left, right, height }) => left >= 0 && right <= 390 && height >= 44,
    ),
  ).toBe(true);
  await filters.click();
  const first = page.locator(".component-row").first();
  await expect(first).toBeInViewport();
  await expect(page.locator(".component-row").nth(2)).toBeAttached();
  await expect(page.locator(".component-trial:not([data-direct]) iframe")).toHaveCount(0);
  const top = (await first.boundingBox()).y;
  const cover = await first.locator(".component-cover").boundingBox();
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".component-trial:not([data-direct]) .component-trial-stage")).toHaveAttribute(
    "data-state",
    "ready",
  );
  expect(Math.abs((await first.boundingBox()).y - top)).toBeLessThan(2);
  expect(await page.locator(".component-trial:not([data-direct]) .component-trial-stage").boundingBox()).toEqual(cover);
  await page.locator("[data-primary-view=designs]").click();
  await page.locator("[data-gallery-choice=page]").click();
  await expect(page).toHaveURL(/#designs.*scope=page/);
  await expect(
    page.locator('[data-design-resource="block:shadcn-login-01"]'),
  ).toBeAttached();
  await expect(page.locator('[data-design-resource^="case:"]')).toHaveCount(
    0,
  );
  await page.locator("[data-gallery-choice=case]").click();
  await expect(page).toHaveURL(/#designs.*scope=case/);
  await expect(
    page.locator('[data-design-resource="case:shadcn-admin"]'),
  ).toBeAttached();
  await expect(
    page.locator('[data-design-resource]:not([data-design-resource^="case:"])'),
  ).toHaveCount(0);
});

test("Card comparison opens four live examples, respects filters and restores from its URL", async ({
  page,
}) => {
  await page.goto("#explore?lang=en");
  const toggle = page.getByRole("button", { name: "Compare card styles" });
  await expect(toggle).toBeHidden();
  await openClassification(page);
  await page.locator("[data-category=cards]").press("Space");
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(page).toHaveURL(/category=cards/);
  await expect(page).toHaveURL(/compare=cards/);
  const comparison = page.locator(".comparison-styles");
  await expect(comparison.locator(".asset-style")).toHaveText([
    "Technology",
    "Neutral minimal",
    "Neutral minimal",
    "Neutral minimal",
  ]);
  await page.reload();
  await expect(comparison.locator(".asset-card")).toHaveCount(4);
  await openClassification(page, "visual");
  await page.locator("[data-visual=technology]").click();
  await expect(comparison.locator(".asset-card")).toHaveAttribute(
    "data-resource",
    "component:galaxy-tilt-card",
  );
  await comparison.locator(".asset-caption [data-details]").click();
  await expect(page).toHaveURL(/component\/galaxy-tilt-card/);
  await page.goBack();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await expect(comparison.locator(".asset-card")).toHaveCount(1);
  await toggle.click();
  await expect(page).not.toHaveURL(/compare=/);
  await expect(page.locator("[data-remove-filter=visual]")).toBeVisible();
  await expect(comparison).toHaveCount(0);
  // Swiper also matches the filters, but isn't part of the curated comparison.
  await expect.poll(() =>
    page.locator("#results .asset-card").evaluateAll((cards) =>
      cards.map((card) => card.dataset.resource),
    ),
  ).toEqual(["component:galaxy-tilt-card", "component:swiper-quick-start"]);
  await toggle.click();
  await page.locator("[data-remove-filter=category]").click();
  await expect(toggle).toBeHidden();
  await expect(page).not.toHaveURL(/compare=/);
});
// Runs in all three engines; no clipboard permissions or Chromium-only APIs.
test("Core filter, navigation, saved state, source and preview workflow", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("#components?lang=en&category=forms&compare=forms&q=username");
  const card = page.locator('[data-resource="component:galaxy-username"]');
  await card.locator("[data-start-preview]").click();
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  await card
    .frameLocator("iframe")
    .locator("input#username")
    .fill("engine@example.com");
  await card.locator("[data-save]").click();
  await expect(page.locator("[data-favorite-count]").first()).toHaveText("1");
  await card.locator(".asset-caption [data-open]").click();
  await expect(page.locator("#case-preview")).toBeVisible();
  await page.locator("[data-tab=code]").click();
  await expect(page.locator("#code-text")).toContainText("<!doctype html>");
  await page.goBack();
  await expect(page.locator("[name=q]")).toHaveValue("username");
  await page.goto("#favorites?lang=en&type=component");
  await expect(page.locator(".asset-card")).toHaveCount(1);
  await page.locator("[data-save]").click();
  await expect(page.locator(".market-empty h2")).toBeFocused();
  await page.goto("#pages?lang=en&category=forms");
  await page.locator("[data-advanced-filters]").click();
  await page.locator("[name=technology][value=react]").check();
  await expect(page.locator(".asset-card").first()).toBeVisible();
  await page.reload();
  await expect(page.locator("[name=technology][value=react]")).toBeChecked();
  await page.goto("#case/shadcn-admin?lang=en");
  await expect(
    page.frameLocator("#case-preview").locator("#root"),
  ).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test("Lazy source loading recovers from a failed module request", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let failed = false;
  await page.route(/\/atlas-source-code-[^/]+\.js$/, async (route) => {
    if (!failed) {
      failed = true;
      await route.abort();
    } else await route.continue();
  });
  await page.goto("#component/galaxy-username?lang=en&tab=code");
  await expect(page.locator("#full-code [role=alert]")).toBeVisible();
  await page.locator("#full-code [data-reload-source]").click();
  await expect(page.locator("#code-text")).toContainText("<!doctype html>");
  expect(errors).toEqual([]);
});

test("A delayed source module cannot overwrite a newer navigation", async ({
  page,
}) => {
  let release;
  const ready = new Promise((resolve) => {
    release = resolve;
  });
  let requested = false;
  await page.route(/\/atlas-source-code-[^/]+\.js$/, async (route) => {
    requested = true;
    await ready;
    await route.continue();
  });
  await page.goto("#component/galaxy-username?lang=en");
  try {
    await page.locator("[data-tab=code]").click();
    await expect.poll(() => requested).toBe(true);
    await page.evaluate(() => {
      location.hash = "#component/magicui-ripple-button?lang=en";
    });
    await expect(page.locator("[data-tab=notes]")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  } finally {
    release();
  }
  await expect(page.locator("#case-preview")).toBeVisible();
  await expect(page.locator("#full-code")).toBeEmpty();
  await page.locator("[data-tab=code]").click();
  await expect(page.locator("#code-text")).toContainText("RippleButton");
  await expect(page.locator("#code-text")).not.toContainText("Bold Username");
});

test("Viewer fit contains the canvas and controls within short desktop and phone windows", async ({
  page,
}) => {
  const { expectViewerContained, expectCanvasContained } =
    await import("./viewer-assertions.mjs");
  for (const [width, height] of [
    [1910, 873],
    [1440, 600],
    [375, 600],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(
      `./?contain=${width}#case/shadcn-admin?lang=en&page=notifications`,
    );
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    await expectViewerContained(page);
    await expectCanvasContained(page);
    await page.locator('[data-device="375"]').click();
    await expectCanvasContained(page);
    await expectViewerContained(page);
    await page.locator('[data-device="0"]').click();
    await expectCanvasContained(page);
  }
});

test("Short landscape motion previews keep canvas, parameter controls and a way back usable", async ({
  page,
}) => {
  const { expectViewerContained, expectCanvasContained } =
    await import("./viewer-assertions.mjs");
  for (const [width, height] of [
    [812, 320],
    [812, 375],
    [1440, 400],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(
      `./?landscape=${width}-${height}#component/magicui-border-beam?lang=en`,
    );
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    await expectViewerContained(page);
    await expectCanvasContained(page);
    await expect(page.locator("#topbar")).toBeHidden();
    const email = page.frameLocator("#case-preview").locator("#email");
    await email.fill("landscape@example.com");
    await expect(email).toHaveValue("landscape@example.com");
    const duration = page.locator("[data-preview-setting=duration]");
    await duration.fill("5");
    await duration.press("Tab");
    await expect(duration).toHaveAttribute("data-applied-value", "5");
    await page.locator("[data-close-viewer]").first().click();
    await expect(page.locator("#topbar")).toBeVisible();
    await expect(page.locator(".experience-viewer")).toHaveCount(0);
  }
});

test("Fullscreen and its API fallback fill the screen and restore keyboard focus", async ({
  page,
}) => {
  const { expectViewerContained } = await import("./viewer-assertions.mjs");
  for (const fallback of [false, true]) {
    if (fallback)
      await page.addInitScript(() => {
        Element.prototype.requestFullscreen = () =>
          Promise.reject(new Error("Not supported"));
      });
    await page.goto(
      `./?fullscreenFallback=${fallback}#component/magicui-border-beam?lang=en`,
    );
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    const input = page.frameLocator("#case-preview").locator("#email");
    await input.fill("screen@example.com");
    await page.locator("[data-fullscreen]").click();
    await expect(page.locator("#preview-panel")).toHaveAttribute(
      "data-fullscreen-active",
      "true",
    );
    if (fallback)
      await expect(page.locator("#preview-panel")).toHaveClass(/is-immersive/);
    await expectViewerContained(page);
    await page.locator("[data-fullscreen-controls]").click();
    await page.locator('[data-device="375"]').click();
    await expect
      .poll(() =>
        page
          .locator("#case-preview")
          .evaluate((f) => f.contentWindow.innerWidth),
      )
      .toBe(375);
    await page.locator("[data-exit-fullscreen]").click();
    await expect(page.locator("#preview-panel")).toHaveAttribute(
      "data-fullscreen-active",
      "false",
    );
    await expect(page.locator("[data-fullscreen]")).toBeFocused();
    await expect(input).toHaveValue("screen@example.com");
    await page.locator("[data-fullscreen]").click();
    await input.press("Escape");
    await expect(page.locator("#preview-panel")).toHaveAttribute(
      "data-fullscreen-active",
      "false",
    );
    await expect(page).toHaveURL(/component\/magicui-border-beam/);
  }
});

test("Details open and close without shifting or resizing the demo", async ({
  page,
}) => {
  const { expectStableDetailToggle } = await import("./detail-stability.mjs");
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 655 });
    await page.goto(`./?notes=${width}#component/magicui-border-beam?lang=en`);
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    await expectStableDetailToggle(page);
    await page.locator('[data-device="768"]').click();
    await expectStableDetailToggle(page);
  }
});

test("Bento's scaled notification animation has no insertion discontinuity", async ({
  page,
}) => {
  const { recordBentoAnimation, expectSmoothBentoAnimation } =
    await import("./bento-animation.mjs");
  await page.clock.install();
  await page.goto("#block/magicui-bento-grid?lang=zh-CN&theme=dark");
  expectSmoothBentoAnimation(await recordBentoAnimation(page));
  expectSmoothBentoAnimation(await recordBentoAnimation(page, true), true);
});

test("Guidance reading, mixed saved state and composer work across engines", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("#guidance?lang=en&kind=skill");
  await expect(page.locator(".guidance-card")).toHaveCount(5);
  await page.locator("#content-filters [name=q]").fill("Baseline UI");
  await expect(page.locator(".guidance-card")).toHaveCount(1);
  await page.locator(".guidance-card h2 a").click();
  await expect(page.locator("h1")).toHaveText("Baseline UI");
  await page.locator('[data-save="guidance:baseline-ui"]').click();
  await expect(page.locator("[data-favorite-count]")).toHaveText("1");
  await page.goto("#favorites?lang=en&domain=guidance");
  await expect(page.locator(".asset-card")).toHaveCount(1);
  await page.locator("[data-save]").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".market-empty h2")).toBeFocused();
  await page.goto("#compose?lang=en&skill=animation-performance");
  await page
    .locator("[name=requirements]")
    .fill("Build a bilingual knowledge library.");
  await page.locator("[name=mode]").selectOption("agent");
  await page.locator("[data-generate-prompt]").click();
  await expect(page.locator("[name=output]")).toHaveValue(
    /animation-performance\/SKILL.md/,
  );
  await expect(page.locator("[data-agent-files] a[download]")).toBeVisible();
  await page.reload();
  await expect(page.locator("[name=requirements]")).toHaveValue(
    "Build a bilingual knowledge library.",
  );
  expect(errors).toEqual([]);
});

test("UI Moments filters icons and avatars on phones and runs a keyboard avatar trial", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 780 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("#library?lang=zh-CN&library=ui-moments&kind=icons");
  const kind = page.locator('[data-kind="icons"]');
  await expect(kind).toBeInViewport();
  await expect(kind).toHaveAttribute("aria-pressed", "true");
  await expect(kind).toContainText("图标与头像");
  await expect(page.locator(".component-row")).toHaveCount(8);
  const id = "ui-moments-fluent-avatar-group";
  await page.locator(`[data-component-pick="${id}"]`).press("Enter");
  const trial = page.locator("#component-try-" + id);
  await expect(trial.locator(".component-trial-stage")).toHaveAttribute(
    "data-state",
    "ready",
  );
  const frame = trial.frameLocator("iframe");
  const button = frame.getByRole("button", { name: "Show team" });
  await button.press("Space");
  await expect(frame.getByText("Leo", { exact: true })).toBeVisible();
  await expect(frame.getByText("Mia", { exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(frame.getByText("Leo", { exact: true })).toBeHidden();
  await expect(button).toBeFocused();
  await expect(trial).toBeVisible();
  await page.goto("#library?lang=en&library=ui-moments&kind=icons");
  await expect(kind).toContainText("Icons & avatars");
  await expect(page.locator(".component-row")).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(375);
});

test("An open native menu survives a late enhancement and releases on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  const gate = Promise.withResolvers();
  await page.route("**/atlas-controls-*.js", async (route) => {
    await gate.promise;
    await route.continue();
  });
  const menu = page.locator("details[data-shell-navigation]");
  const summary = menu.locator("summary");
  const link = menu.locator("a").first();
  try {
    await page.goto("#library?lang=en", { waitUntil: "commit" });
    await expect(page.locator(".component-row")).toHaveCount(12);
    const logo = await page.locator(".market-header .brand-name").boundingBox();
    const saved = await page.locator(".saved-shortcut").boundingBox();
    expect(logo.x + logo.width).toBeLessThanOrEqual(saved.x);
    await summary.press("Enter");
    await expect(link).toBeVisible();
    await link.focus();
  } finally {
    gate.resolve();
  }
  await expect(page.locator("#topbar .language-trigger")).toBeAttached();
  await expect(link).toBeFocused();
  await link.press("Escape");
  await expect(link).toBeHidden();
  await expect(summary).toBeFocused();
  await page.locator("#filters [name=q]").focus();
  await expect(page.locator("button.more-nav-trigger")).toBeVisible();
});

test("Desktop library keeps visible posters in place through control and theme changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  const gate = Promise.withResolvers();
  await page.route("**/atlas-controls-*.js", async (route) => {
    await gate.promise;
    await route.continue();
  });
  const covers = page.locator(".component-cover img");
  const sample = page.locator('[data-poster="bencho-context-meter"] img');
  let box;
  try {
    await page.goto("#library?lang=en", { waitUntil: "domcontentloaded" });
    await expect(covers).toHaveCount(12);
    // WebKit waits for window.load (including the held module) before
    // resolving document.fonts.ready. Wait for the visible face directly.
    await page.evaluate(() => document.fonts.load("13px Geist"));
    box = await sample.boundingBox();
  } finally {
    gate.resolve();
  }
  await expect(page.locator("#topbar .language-trigger")).toBeAttached();
  async function decoded() {
    return covers.evaluateAll((images) => images.slice(0, 9).every((img) =>
      img.complete && img.naturalWidth > 0 && img.naturalHeight > 0,
    ));
  }
  await expect.poll(decoded).toBe(true);
  const light = await sample.getAttribute("src");
  expect(light?.startsWith("data:image/webp;base64,")).toBe(true);
  expect(await sample.boundingBox()).toEqual(box);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(covers.first()).toHaveAttribute("src", /-dark-[\w-]{12}\.webp$/);
  await expect.poll(async () => (await sample.getAttribute("src")) !== light).toBe(true);
  await expect.poll(decoded).toBe(true);
  expect(await sample.boundingBox()).toEqual(box);
});

test("Workout lens tracks a drag with the glass renderer or its CSS fallback", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 240 });
  await page.goto(
    "examples/ui-market/index.html?embed=1&lang=en&item=react-glass-drag-segments",
  );
  const group = page.getByRole("radiogroup", { name: "Workout" });
  const run = page.getByRole("radio", { name: "Run" });
  await expect(run).toBeChecked();
  await expect(group.locator("canvas")).toBeAttached();
  await expect
    .poll(() =>
      group.evaluate((el) => el.matches("[data-lg-entered],[data-lg-fallback]")),
    )
    .toBe(true);
  const { x, y, width, height } = await group.boundingBox();
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.81, y + height / 2, { steps: 10 });
  await expect(run).toBeChecked();
  if ((await group.getAttribute("data-lg-fallback")) !== null) {
    const centre = await group.evaluate((el) =>
      parseFloat(getComputedStyle(el, "::before").left),
    );
    expect(centre).toBeGreaterThan(width * 0.7);
  } else {
    await expect(group.locator("canvas")).toBeVisible();
  }
  await page.mouse.up();
  await expect(page.getByRole("radio", { name: "Cycle" })).toBeChecked();
  await expect(page.locator("output")).toContainText("18.5");
});

test("Holding the bottom bar lifts a continuous lens without hiding its icons", async ({
  page,
}) => {
  await page.setViewportSize({ width: 270, height: 204 });
  await page.goto(
    "examples/ui-market/index.html?embed=1&theme=dark&lang=en&item=react-glass-drag-tabbar",
  );
  const nav = page.getByRole("navigation", { name: "Landscapes" });
  const peaks = nav.getByRole("button", { name: "Peaks" });
  const lens = nav.locator(".lgtb-lens");
  await expect(peaks).toHaveAttribute("aria-current", "page");
  const track = await nav.boundingBox();
  const start = await peaks.boundingBox();
  const y = start.y + start.height / 2;
  await page.mouse.move(start.x + start.width / 2, y);
  await page.mouse.down();
  const follows = async (x) => {
    await expect.poll(async () => {
      const b = await lens.boundingBox();
      return (
        b && Math.abs(b.x + b.width / 2 - x) < 3 &&
        b.y < track.y - 16 && b.y + b.height > track.y + track.height + 16 &&
        b.x >= 0 && b.x + b.width <= 270 &&
        b.y >= 0 && b.y + b.height <= 204
      );
    }).toBe(true);
  };
  await follows(start.x + start.width / 2);
  await expect(peaks.locator(".lgtb-item-content")).toHaveCSS("opacity", "1");
  // The exact boundary is deliberately far from either snap point.
  await page.mouse.move(start.x + start.width, y, { steps: 6 });
  await follows(start.x + start.width);
  const magnified = await nav.locator(".lgtb-item-icon").evaluateAll((icons) =>
    icons.map((icon) => icon.getBoundingClientRect().width / icon.offsetWidth),
  );
  expect(magnified[1]).toBeGreaterThan(1.05);
  expect(magnified[2]).toBeGreaterThan(1.05);
  for (const offset of [2.5, -0.5]) {
    const x = start.x + start.width * offset;
    await page.mouse.move(x, y, { steps: 9 });
    await follows(x);
    await expect(page.locator("output")).toHaveText("Lake Louise");
  }
  await page.mouse.up();
  await expect(page.locator("output")).toHaveText("Big Sur");
  await expect.poll(async () => (await lens.boundingBox()).height).toBeLessThan(track.height);
  const coast = nav.getByRole("button", { name: "Coast" });
  await coast.press("ArrowRight");
  await expect(peaks).toBeFocused();
  await peaks.press("Enter");
  await expect(page.locator("output")).toHaveText("Lake Louise");
});
