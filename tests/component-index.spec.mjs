import { test, expect } from "@playwright/test";

test("A control type is shareable and source opens without starting a trial", async ({
  page,
}) => {
  await page.goto("#home?lang=zh-CN");
  await page.locator('.home-kinds [href*="kind=switches"]').click();
  const switches = page.locator("[data-kind=switches]");
  await expect(switches).toHaveAttribute("aria-pressed", "true");
  const cards = page.locator(".component-row");
  await expect(cards).toHaveCount(4);
  await page.locator("#filters [name=q]").fill("墨滴");
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(cards).toHaveAttribute(
    "data-component-pick",
    "ui-moments-ink-switch",
  );
  await expect(page.locator(".component-trial iframe")).toHaveCount(0);
  const code = page.locator(".component-source");
  await code.press("Enter");
  await expect(page).toHaveURL(/#component\/ui-moments-ink-switch.*tab=code/);
  await expect(page.locator("#code-text")).not.toBeEmpty();
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(code).toBeFocused();
  await expect(switches).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-remove-filter=q]").click();
  await expect(cards).toHaveCount(4);
  await page.locator("[data-remove-filter=kind]").click();
  await expect(cards).toHaveCount(12);
  await expect(page).not.toHaveURL(/kind=/);
});

test("The narrow index reveals the selected type and combines with other filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("#library?lang=en&kind=text");
  const text = page.locator("[data-kind=text]");
  await expect(text).toBeInViewport();
  await page.locator("[data-advanced-filters]").click();
  await page.locator("[data-gallery-choice=effects]").click();
  await expect(page.locator(".component-row")).toHaveCount(3);
  await expect(page.locator("[data-kind=buttons]")).toBeDisabled();
  await expect(page.locator("#results iframe")).toHaveCount(0);
  await page.locator("[data-reset-filters]").click();
  await expect(page.locator("[data-kind=all]")).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator("[data-kind=buttons]")).toBeEnabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("A live cover stays interactive when its tools open and close", async ({ page }) => {
  await page.goto("#library?lang=en");
  const card = page.locator('[data-poster="ui-moments-bloom-toggle"]');
  const flower = card.frameLocator("iframe").getByRole("switch");
  await expect(flower).toBeChecked();
  await flower.click();
  await expect(flower).not.toBeChecked();
  await expect(page).not.toHaveURL(/demo=/);
  await card.locator(".component-row").press("Enter");
  await expect(card.getByRole("link", { name: "Open full preview" })).toBeVisible();
  await expect(flower).not.toBeChecked();
  await card.locator(".component-row").press("Enter");
  await flower.press("Space");
  await expect(flower).toBeChecked();
  await expect(card.locator(".component-source")).toBeVisible();
  await expect(page.locator(".component-trial[data-direct]")).toHaveCount(3);
  await expect(page.locator("#component-try-antd-form iframe")).toHaveCount(0);
});

test("Compact filters keep the first phone preview high and selections removable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("#library?lang=zh-CN");
  const toggle = page.locator("[data-advanced-filters]");
  const cover = page.locator(".component-cover").first();
  await expect(cover).toBeInViewport({ ratio: 1 });
  expect((await cover.boundingBox()).y).toBeLessThan(330);
  await toggle.click();
  await page.locator("[data-gallery-choice=input]").click();
  await page.locator("[data-platform-choice=web]").click();
  await toggle.click();
  await expect(page.locator(".gallery-choice-strip")).toBeHidden();
  await page.locator("[data-remove-filter=purpose]").click();
  await page.locator("[data-remove-filter=platform]").click();
  await expect(page).not.toHaveURL(/purpose=|platform=/);
  await toggle.click();
  await expect(page.locator("[data-platform-choice=all]")).toHaveAttribute("aria-pressed", "true");
});

test("An empty collection offers a route to real components", async ({ page }) => {
  await page.goto("#favorites?lang=en");
  const empty = page.locator(".saved-empty");
  await expect(empty.getByRole("heading")).toHaveText("No saved items yet");
  await empty.getByRole("link", { name: "Browse components" }).click();
  await expect(page.locator(".component-row")).toHaveCount(12);
  await page.locator("#filters [name=q]").fill("No match x870");
  await expect(page.locator(".market-empty [data-reset-filters]")).toBeVisible();
});

test("Prompt artwork stays paired with the task after filtering", async ({ page }) => {
  await page.goto("#prompts?lang=en");
  const drawings = page.locator(".prompt-art svg");
  await expect(drawings).toHaveCount(4);
  await page.locator("[data-content-filter=task][data-value=improve]").click();
  await expect(drawings).toHaveCount(1);
  expect((await drawings.boundingBox()).height).toBeGreaterThan(64);
  const save = page.locator(".prompt-grid .asset-save");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const box = await drawings.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL(/prompts\/visual-quality/);
});
