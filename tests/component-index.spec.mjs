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
