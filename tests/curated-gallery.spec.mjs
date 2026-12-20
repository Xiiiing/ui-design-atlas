import { expect, test } from "@playwright/test";
import { listedResources } from "../catalog.js";
import { designScope } from "../atlas/library-classification.js";

const catalogue = listedResources.filter((item) => !designScope(item));

test("Home search and quick trials open the right component on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=zh-CN");
  const search = page.getByRole("searchbox", { name: "搜索组件" });
  await search.fill("  流光边框  ");
  await search.press("Enter");
  await expect(page).toHaveURL(/#component\/magicui-border-beam/);
  await page.goBack();
  await search.fill("  流光边  ");
  await search.press("Enter");
  await expect(page).toHaveURL(/#library.*q=/);
  await expect(search).toHaveValue("流光边");
  await expect(page.locator(".component-row")).toHaveAttribute(
    "data-component-pick",
    "magicui-border-beam",
  );
  await page.goBack();
  await search.fill("   ");
  await search.press("Enter");
  await expect(page.locator(".component-results-count")).toHaveText(
    `${catalogue.length} 个组件`,
  );
  await expect(page).not.toHaveURL(/[?&]q=/);
  await page.goBack();

  const links = page
    .getByRole("navigation", { name: "快速试用" })
    .locator(".wall-demo");
  await expect(links).toHaveCount(24);
  for (const link of [links.nth(0), links.nth(8), links.nth(16)]) {
    await expect(link).toBeInViewport({ ratio: 0.95 });
    const id = new URLSearchParams(
      (await link.getAttribute("href")).split("?")[1],
    ).get("demo");
    expect(catalogue.map((item) => item.id)).toContain(id);
    await link.click();
    const button = page.locator(`[data-component-pick="${id}"]`);
    await expect(button).toBeFocused();
    await expect(
      page.locator(`#component-try-${id} [data-state=ready] iframe`),
    ).toBeInViewport({ ratio: 0.95 });
    await page.goBack();
    await expect(links.first()).toBeVisible();
  }
});

test("All public entries load once, and style comparisons reuse public entries", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#library?lang=en");
  const cards = page.locator("[data-component-pick]");
  const more = page.locator("[data-more]");
  await expect(more).toBeVisible();
  while (await more.count()) {
    const previous = await cards.count();
    await more.click();
    await expect.poll(() => cards.count()).toBeGreaterThan(previous);
  }
  const ids = await cards.evaluateAll((nodes) =>
    nodes.map((el) => el.dataset.componentPick),
  );
  expect(ids.sort()).toEqual(catalogue.map((r) => r.id).sort());
  await page.keyboard.press("Control+k");
  await page.locator("#quick-search").fill("Morrow Form");
  await expect(page.locator('[data-open="component:folio-form"]')).toHaveCount(
    0,
  );
  await page.locator("[data-close-search]").click();
  await expect(page.locator("#search-dialog")).toBeHidden();

  await page
    .locator(".library-title")
    .getByRole("link", { name: "Compare styles" })
    .click();
  const compare = page.getByRole("navigation", { name: "Compare patterns" });
  await expect(compare.getByRole("link")).toHaveCount(7);
  const variants = page.locator(".comparison-styles .asset-card");
  await expect(variants).toHaveCount(4);
  const rows = await variants.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().top),
  );
  expect(new Set(rows).size).toBe(1);
  await page.locator('#filters input[name="q"]').fill("no-such-match");
  await expect(page.locator(".market-empty")).toBeVisible();
  await compare.getByRole("link", { name: "Tables" }).click();
  await expect(page).toHaveURL(/compare=table/);
  await page.reload();
  await expect(variants).toHaveCount(3);
  await expect(
    page.locator('.comparison-styles [data-resource$="-table"]'),
  ).toHaveCount(2);
  await variants.first().locator(".asset-caption a").first().click();
  await expect(page).toHaveURL(/#component\/antd-table/);
  await page.locator('.viewer-resource-nav [data-neighbor="1"]').click();
  await expect(page).toHaveURL(/#component\/fluent-data-grid/);
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(variants).toHaveCount(3);
  await page
    .locator(".library-title")
    .getByRole("link", { name: "All components" })
    .click();
  await expect(cards).toHaveCount(12);
  await expect(page.locator(".component-results-count")).toHaveText(
    `${catalogue.length} components`,
  );
});

test("Narrow trials fit the usage controls and expose a working sidebar trigger", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("#library?lang=en&demo=bencho-context-meter");
  const meter = page.locator("#component-try-bencho-context-meter iframe");
  await expect(meter).toBeInViewport({ ratio: 0.95 });
  await expect
    .poll(() =>
      meter.evaluate((iframe) => {
        const root = iframe.contentDocument.scrollingElement;
        return root.scrollHeight - root.clientHeight;
      }),
    )
    .toBeLessThanOrEqual(1);
  await meter
    .contentFrame()
    .getByRole("button", { name: "Bar", exact: true })
    .click();

  await page.goto("#library?lang=en&demo=shadcn-admin-sidebar");
  const trial = page.locator("#component-try-shadcn-admin-sidebar iframe");
  await expect(trial).toBeInViewport({ ratio: 0.95 });
  const sidebar = trial.contentFrame();
  const trigger = sidebar.getByRole("button", { name: "Toggle Sidebar" });
  await trigger.click();
  const menu = sidebar.getByRole("dialog", { name: "Sidebar" });
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("An old filtered trial link restores one shared selection without listing it in search", async ({
  page,
}) => {
  await page.goto(
    "#library?lang=en&demo=atlas-upload&q=Local%20file%20picker&project=atlas-compositions",
  );
  const card = page.locator("[data-component-pick=atlas-upload]");
  await expect(card).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.locator("#component-try-atlas-upload [data-state=ready] iframe"),
  ).toBeVisible();
  await expect(page.locator("#component-results-title")).toHaveText(
    "Shared component",
  );
  await card.press("Enter");
  await expect(page).not.toHaveURL(/demo=/);
  await expect(card).toHaveCount(0);
  await expect(page.locator(".market-empty h2")).toBeFocused();
  await page.locator(".market-empty [data-reset-filters]").click();
  await expect(page.locator(".component-results-count")).toHaveText(
    `${catalogue.length} components`,
  );
  await expect(card).toHaveCount(0);

  // Leave the shared trial open, then visit a fresh list and close a new trial.
  await page.goto("#library?lang=en&demo=atlas-upload");
  await expect(card).toHaveAttribute("aria-expanded", "true");
  await page.goto("#library?lang=en");
  const dial = page.locator("[data-component-pick=ui-moments-detent-dial]");
  await expect(card).toHaveCount(0);
  await dial.press("Enter");
  await expect(dial).toHaveAttribute("aria-expanded", "true");
  await dial.press("Enter");
  await expect(dial).toHaveAttribute("aria-expanded", "false");
  await expect(page).not.toHaveURL(/demo=/);
  await expect(card).toHaveCount(0);
});
