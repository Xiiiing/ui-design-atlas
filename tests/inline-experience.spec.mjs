import { copyCardPrompt } from "./navigation.mjs";
import { test, expect } from "@playwright/test";
import { findResource, resourcePrompt } from "../catalog.js";

test("Visible cards operate directly and expose prompt, details and filter tags", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("#components?lang=en&category=buttons&compare=buttons");
  const card = page.locator('[data-resource="component:galaxy-synthwave"]');
  await card.locator("[data-start-preview]").click();
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  const url = page.url();
  await card
    .frameLocator("iframe")
    .locator("button.container")
    .first()
    .click();
  await expect(card.frameLocator("iframe").locator("button.container")).toBeFocused();
  expect(page.url()).toBe(url);
  await copyCardPrompt(page, card);
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(resourcePrompt(findResource("galaxy-synthwave"), "en"));
  await card.locator("[data-resource-tag=style]").click();
  await expect(page).toHaveURL(/category=buttons.*style=technology/);
  await expect(page.locator(".asset-card")).toHaveCount(1);
  await page.goBack();
  await expect(page.locator(".comparison-styles .asset-card")).toHaveCount(4);
});

test("Inline forms accept input on touch devices without opening a viewer", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 900 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  await page.goto(
    "http://127.0.0.1:4173/ui-design-atlas/#components?lang=en&q=username&category=forms&compare=forms",
  );
  const card = page.locator('[data-resource="component:galaxy-username"]');
  await card.locator("[data-start-preview]").tap();
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  const form = card.frameLocator("iframe");
  await form.locator("input#username").fill("demo@example.com");
  await expect(form.locator("#username")).toHaveValue("demo@example.com");
  await expect(page).toHaveURL(/#components/);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await context.close();
});

test("Failed card loads retry in place and scrolling never starts other previews", async ({
  page,
}) => {
  await page.route("**/galaxy/synthwave/index.html?**", (r) =>
    r.fulfill({ status: 503, contentType: "text/html", body: "Unavailable" }),
  );
  await page.goto("#components?lang=en&category=buttons&compare=buttons");
  const card = page.locator('[data-resource="component:galaxy-synthwave"]');
  await card.locator("[data-start-preview]").click();
  await expect(card).toHaveAttribute("data-preview-state", "error");
  const before = await card.boundingBox();
  await page.unroute("**/galaxy/synthwave/index.html?**");
  await card.getByRole("button", { name: /Retry preview/ }).click();
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  expect(await card.boundingBox()).toEqual(before);
  await page.goto("#components?lang=en");
  for (const y of [0, 500, 1200, 2200, 4000]) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await expect(page.locator(".asset-live iframe")).toHaveCount(0);
  }
});

test("Focused demos survive recycling, keyboard input works and forged card messages are ignored", async ({
  page,
}) => {
  await page.goto("#components?lang=en");
  const card = page.locator('[data-resource="component:magicui-border-beam"]');
  const start = card.locator("[data-start-preview]");
  await start.press("Enter");
  await expect(card).toHaveClass(/is-live/);
  await expect(card.locator("iframe")).toBeFocused();
  const input = card.frameLocator("iframe").locator("input[type=email]");
  await input.fill("focus@example.com");
  await input.press("Tab");
  await expect(
    card.frameLocator("iframe").locator("input[type=password]"),
  ).toBeFocused();
  await card.locator("iframe").evaluate((f) => {
    f.dataset.instance = "focused";
    window.dispatchEvent(
      new MessageEvent("message", {
        origin: location.origin,
        source: f.contentWindow,
        data: { type: "atlas:inline-error", resourceId: "another-resource" },
      }),
    );
    window.dispatchEvent(
      new MessageEvent("message", {
        origin: location.origin,
        source: window,
        data: { type: "atlas:inline-error", resourceId: "magicui-border-beam" },
      }),
    );
  });
  await expect(card).toHaveAttribute("data-preview-state", "ready");
  await page.evaluate(() => scrollTo(0, 4000));
  await expect(card.locator("iframe")).toHaveAttribute(
    "data-instance",
    "focused",
  );
  expect(await page.locator(".asset-live iframe").count()).toBeLessThanOrEqual(
    8,
  );
  await page.locator(".asset-caption a").last().focus();
  await expect(card.locator("iframe")).toHaveCount(0);
  await card.locator("[data-start-preview]").click();
  await expect(card).toHaveClass(/is-live/);
  await expect(input).toHaveValue("");
});

test("Card copy fallback preserves the exact selected resource and language without moving cards", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("denied")) },
    }),
  );
  for (const lang of ["en", "zh-CN"]) {
    await page.goto(`#components?lang=${lang}&category=buttons&compare=buttons`);
    const card = page.locator('[data-resource="component:galaxy-synthwave"]');
    await card.scrollIntoViewIfNeeded();
    const before = await card.boundingBox();
    await copyCardPrompt(page, card);
    await expect(page.locator("#copy-fallback")).toBeVisible();
    await expect(page.locator("#fallback-text")).toHaveValue(
      resourcePrompt(findResource("galaxy-synthwave"), lang),
    );
    expect(await card.boundingBox()).toEqual(before);
    await page.locator("#fallback-close").click();
    await expect(card.locator(".card-menu-trigger")).toBeFocused();
    expect(await card.boundingBox()).toEqual(before);
  }
});

test("Tag URLs combine filters, survive reload and history, and remove one condition at a time", async ({
  page,
  context,
}) => {
  await page.goto("#components?lang=en&category=buttons&compare=buttons&source=source-available");
  const tag = page.locator(
    '[data-resource="component:galaxy-synthwave"] [data-resource-tag=style]',
  );
  const url = await tag.getAttribute("href");
  expect(url).toContain("source=source-available");
  expect(url).toContain("category=buttons");
  await tag.click();
  await expect(page).toHaveURL(/style=technology/);
  await page.reload();
  const other = await context.newPage();
  await other.goto(page.url());
  expect(await other.locator(".asset-card").count()).toBe(
    await page.locator(".asset-card").count(),
  );
  await other.close();
  await page.locator("[data-remove-filter=style]").click();
  await expect(page).not.toHaveURL(/style=/);
  await expect(page).toHaveURL(/source=source-available/);
  await page.goBack();
  // Removing a chip updates the current search; Back returns the prior card-tag navigation.
  await expect(page).toHaveURL(/category=buttons/);
  await page.goForward();
  await page.locator("[data-reset-filters]").click();
  await expect(page.locator("[data-remove-filter]")).toHaveCount(0);
});

test("Adjusted compact previews fit phone cards without truncation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  for (const id of ["magicui-dock", "magicui-magic-card"]) {
    await page.goto(
      `#components?lang=en&${id === "magicui-magic-card" ? "category=cards&compare=cards&" : ""}q=${encodeURIComponent(findResource(id).name.en)}`,
    );
    const card = page.locator(`[data-resource="component:${id}"]`);
    await card.locator("[data-start-preview]").click();
    await expect(card).toHaveClass(/is-live/);
    const size = await card.locator("iframe").evaluate((f) => {
      const d = f.contentDocument,
        el = d.querySelector(".demo-surface") || d.scrollingElement;
      return {
        w: el.clientWidth,
        sw: el.scrollWidth,
        h: f.contentWindow.innerHeight,
        sh: el.scrollHeight,
      };
    });
    expect(size.sw).toBeLessThanOrEqual(size.w + 1);
    expect(size.sh).toBeLessThanOrEqual(size.h + 1);
  }
  await page.goto("#components?lang=en&q=metric");
  await expect(
    page.locator('[data-resource="component:shadcn-admin-metric-cards"]'),
  ).toHaveAttribute("data-experience", "canvas");
});

test("A touch swipe starting inside a compact iframe scrolls the resource list", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 375, height: 900 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto(
      "http://127.0.0.1:4173/ui-design-atlas/#components?lang=en&category=buttons&compare=buttons",
    );
    const card = page.locator('[data-resource="component:galaxy-synthwave"]');
    await card.locator("[data-start-preview]").click();
    await expect(card).toHaveClass(/is-live/);
    const box = await card.locator("iframe").boundingBox(),
      before = await page.evaluate(() => scrollY);
    const session = await context.newCDPSession(page),
      x = Math.round(box.x + 20),
      y = Math.round(box.y + box.height - 35);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let delta = 20; delta <= 200; delta += 20) {
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x, y: y - delta }],
      });
      await page.waitForTimeout(20);
    }
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(before + 100);
    await expect(page).toHaveURL(/#components/);
  } finally {
    await context.close();
  }
});
