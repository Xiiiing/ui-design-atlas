import { test, expect } from "@playwright/test";
import { listedResources } from "../catalog.js";
import { componentKind } from "../atlas/library-classification.js";

test("A control type is shareable and source opens without starting a trial", async ({
  page,
}) => {
  await page.goto("#home?lang=zh-CN");
  await page.locator('.home-kinds [href*="kind=switches"]').click();
  const switches = page.locator("[data-kind=switches]");
  await expect(switches).toHaveAttribute("aria-pressed", "true");
  const cards = page.locator(".component-row");
  const switchCount = listedResources.filter(
    (resource) => componentKind(resource) === "switches",
  ).length;
  await expect(cards).toHaveCount(Math.min(switchCount, 12));
  await expect(
    page.locator('[data-component-pick="ui-moments-pull-cord"]'),
  ).toBeVisible();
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
  await expect(cards).toHaveCount(Math.min(switchCount, 12));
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
  await expect(page.locator(".component-trial[data-direct]")).toHaveCount(4);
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

test("Trial actions stay together on the smallest phone and support keyboard use", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("#library?lang=en&library=galaxy&demo=galaxy-saturn");
  const actions = page.getByRole("group", { name: "Component actions" });
  const controls = actions.locator("a,button");
  await expect(controls).toHaveCount(6);
  const bounds = await controls.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));
  for (const box of bounds) {
    expect(box.y).toBe(bounds[0].y);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.right).toBeLessThanOrEqual(320);
  }
  const save = actions.getByRole("button", { name: /Save/ });
  await save.press("Space");
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Tab");
  await expect(actions.getByRole("button", { name: "Copy prompt" })).toBeFocused();
  await page.keyboard.press("Tab");
  const share = actions.getByRole("button", { name: "Share with AI" });
  await expect(share).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#share-ai input")).toHaveValue(/galaxy-saturn\.md$/);
  await page.keyboard.press("Escape");
  await expect(share).toBeFocused();
  await actions.getByRole("link", { name: "Use in a prompt" }).click();
  await expect(page.locator("#compose-reference")).toContainText("Explore Saturn");
  const mode = page.getByRole("combobox", { name: "Usage environment" });
  await mode.press("Enter");
  await expect(page.getByRole("option", { name: "Ordinary chat" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { name: "Coding assistant" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(mode).toHaveText("Coding assistant");
  await expect(mode).toBeFocused();
  await expect(page.locator("[name=mode]")).toHaveValue("agent");
});

test("Chinese trial labels fit on one line at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("#library?lang=zh-CN&library=galaxy&demo=galaxy-saturn");
  const controls = page.getByRole("group", { name: "组件操作" }).locator("a,button");
  await expect(controls).toHaveCount(6);
  await page.evaluate(() => document.fonts.ready);
  const sizes = await controls.evaluateAll((items) => items.map((item) => {
    const range = document.createRange();
    range.selectNodeContents(item.lastChild);
    return [range.getClientRects().length, item.clientWidth, item.getBoundingClientRect().right];
  }));
  for (const [lines, width, right] of sizes) {
    expect(lines).toBe(1);
    expect(width).toBeGreaterThanOrEqual(44);
    expect(right).toBeLessThanOrEqual(320);
  }
});
