import { test, expect } from "@playwright/test";
import { searchResources, listedResources } from "../catalog.js";

test("Deferred descriptions retry and feed the gallery and quick search only once", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/details/descriptions.json*", (route) => {
    requests++;
    return requests === 1 ? route.fulfill({ status: 503 }) : route.continue();
  });
  await page.goto("#library?lang=en");
  await expect(page.locator("[data-component-pick]").first()).toBeVisible();
  expect(requests).toBe(0);
  await page.locator('#filters input[name="q"]').fill("燃油效率");
  await page.locator("[data-retry-descriptions]").click();
  await expect(page.locator("#results [data-component-pick]")).toHaveCount(2);
  await expect(
    page.locator("#results [data-component-pick]").first(),
  ).toHaveAttribute(
    "data-component-pick",
    "ui-moments-astryx-chart-brush-scatter",
  );
  await page.locator('#filters input[name="q"]').fill("表单校验");
  await expect(page.locator("#results [data-component-pick]").first())
    .toHaveAttribute("data-component-pick", "antd-form");
  await page.keyboard.press("Control+k");
  await page.locator("#quick-search").fill("fuel economy");
  await expect(page.locator("#search-results a").first()).toHaveAttribute(
    "data-open",
    "component:ui-moments-astryx-chart-brush-scatter",
  );
  expect(requests).toBe(2);
});

test("Opening filters during the first query preserves the input and uses one deferred request", async ({
  page,
}) => {
  const gate = Promise.withResolvers();
  let requests = 0;
  await page.route("**/details/descriptions.json*", async (route) => {
    requests++;
    await gate.promise;
    await route.continue();
  });
  await page.goto("#library?lang=zh-CN");
  const cards = page.locator("#results .asset-card");
  await expect(cards).toHaveCount(12);
  try {
    // Run these events in one task, before the input scheduler can fire.
    await page.locator('#filters input[name="q"]').evaluate((input) => {
      input.value = "流光边框";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      document.querySelector("[data-advanced-filters]").click();
    });
    await expect.poll(() => requests).toBe(1);
    await expect(cards).toHaveCount(12);
    await page.locator("[data-gallery-choice=effects]").click();
  } finally {
    gate.resolve();
  }
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute("data-resource", "component:magicui-border-beam");
  expect(requests).toBe(1);
});

test("Home suggestions ignore an older query when the descriptions arrive late", async ({
  page,
}) => {
  const { promise, resolve } = Promise.withResolvers();
  await page.route("**/details/descriptions.json*", async (route) => {
    await promise;
    await route.continue();
  });
  await page.goto("#home?lang=en");
  const input = page.locator(".home-search input");
  const pending = page.waitForRequest("**/details/descriptions.json*");
  await input.fill("Border Beam");
  await pending;
  await input.fill("fuel economy");
  resolve();
  await expect(page.locator(".home-matches a").first()).toHaveAttribute(
    "href",
    /ui-moments-astryx-chart-brush-scatter/,
  );
  await input.press("Enter");
  await expect(page.locator("#results [data-component-pick]")).toHaveCount(2);
});

test("List and keyboard search rank exact names first and preserve filters and history", async ({
  page,
}) => {
  await page.goto("#explore?lang=en");
  for (const query of [
    "Border Beam",
    "流光边框",
    "antd 表格",
    "微软",
    "编辑式",
    "科技感",
    "中性极简",
    "数据展示",
    "Drag",
  ]) {
    await page.locator("[name=q]").fill(query);
    const expected = searchResources(query)[0];
    await expect(page.locator("#results .asset-card").first()).toHaveAttribute(
      "data-resource",
      `${expected.type}:${expected.id}`,
    );
    await page.keyboard.press("Control+k");
    await page.locator("#quick-search").fill(query);
    await expect(page.locator("#search-results a").first()).toHaveAttribute(
      "data-open",
      `${expected.type}:${expected.id}`,
    );
    await page.locator("[data-close-search]").click();
    await expect(page.locator("#search-dialog")).not.toBeVisible();
  }
  await page.locator("[name=q]").fill("Border Beam");
  await page.locator("#results .asset-caption [data-open]").first().click();
  await page.goBack();
  await expect(page.locator("[name=q]")).toHaveValue("Border Beam");
  await page.reload();
  await expect(page.locator("#results .asset-card").first()).toHaveAttribute(
    "data-resource",
    "component:magicui-border-beam",
  );
  await page.goto("#motion?lang=en&category=buttons&q=magic");
  await expect(page.locator("#results .asset-card")).toHaveCount(2);
  await page.locator("[name=q]").fill("no-such-resource");
  await expect(page.locator(".market-empty")).toBeVisible();
  await page.locator(".market-empty [data-reset-filters]").click();
  const cards = page.locator("#results .asset-card");
  const total = listedResources.filter((r) => r.motion).length;
  await expect(cards.first()).toBeVisible();
  for (
    let visible = await cards.count();
    visible < total;
    visible = await cards.count()
  ) {
    await page.getByRole("button", { name: "Explore more" }).click();
    await expect.poll(() => cards.count()).toBeGreaterThan(visible);
  }
  await expect(cards).toHaveCount(total);
});
