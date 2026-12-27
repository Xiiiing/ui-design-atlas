import { test, expect } from "@playwright/test";
import { resources } from "../catalog.js";
import {
  componentPurpose,
  componentPurposes,
  designScope,
} from "../atlas/library-classification.js";

test("The public catalogue has one primary home per resource", async ({
  page,
}) => {
  for (const resource of resources) {
    if (designScope(resource)) expect(componentPurpose(resource)).toBe("");
    else expect(componentPurposes).toHaveProperty(componentPurpose(resource));
  }
  await page.goto("./");
  await expect(page.locator(".market-navigation a")).toHaveText([
    "首页",
    "组件库",
    "界面设计",
    "提示词",
  ]);
  await page.locator("[data-primary-view=library]").click();
  await page.locator("[name=q]").fill("流光边框");
  await page.locator("[data-advanced-filters]").click();
  await page.locator("[data-gallery-choice=effects]").click();
  // The previous cards remain usable while search metadata is in flight.
  await expect(page.locator("#results .asset-card")).toHaveCount(1);
  await expect(page.locator("#results .asset-card")).toHaveAttribute(
    "data-resource",
    "component:magicui-border-beam",
  );
  await expect(
    page.locator("#results .asset-type, #results .asset-libraries"),
  ).toHaveCount(0);
  await expect(page.locator(".component-name")).toHaveText("流光边框");

  await page.locator("[data-primary-view=designs]").click();
  const exhibit = page.locator(".exhibit-designs");
  await expect(exhibit.locator("[data-exhibit-stage]")).toBeVisible();
  const selector = exhibit.getByRole("combobox", { name: "选择界面" });
  await selector.click();
  await page.getByRole("option", { name: "Shadcn Admin", exact: true }).click();
  await expect(selector).toHaveText("Shadcn Admin");
  await exhibit.locator("[data-active] button").click();
  await exhibit.getByRole("button", { name: "任务管理", exact: true }).click();
  const taskPage = exhibit.locator("[data-exhibit-open]");
  await expect(taskPage).toHaveAttribute("href", /page=tasks/);
  await taskPage.click();
  await expect(page).toHaveURL(/#case\/shadcn-admin.*page=tasks/);
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(taskPage).toBeFocused();
  await page.locator("[data-gallery-choice=case]").click();
  await expect(exhibit.locator("[data-design-resource]")).toHaveCount(
    resources.filter((r) => r.type === "case").length,
  );
  await page.locator("[data-gallery-choice=page]").click();
  await page.locator("[name=q]").fill("dashboard 01");
  await expect(
    exhibit.locator('[data-design-resource="block:shadcn-dashboard-01"]'),
  ).toBeVisible();

  await page.locator("[data-primary-view=prompts]").click();
  await expect(page.locator(".prompt-grid .guidance-card")).toHaveCount(4);
  await expect(
    page.locator(".prompt-grid :is(.guidance-kind, .guidance-card-footer)"),
  ).toHaveCount(0);
  await page.locator("[data-content-filter=task][data-value=improve]").click();
  await expect(page.locator(".prompt-grid .guidance-card")).toHaveCount(1);
  await page.locator(".prompt-grid h2 a").click();
  await expect(page.locator(".guidance-reading")).toBeVisible();
  await expect(page.locator(".guidance-status")).toBeVisible();
  await page.getByRole("link", { name: /返回提示词/ }).click();
  await expect(page.locator(".prompt-grid .guidance-card")).toHaveCount(1);
  await expect(
    page.locator("[data-content-filter=task][data-value=improve]"),
  ).toHaveAttribute("aria-pressed", "true");
});

test("A mobile gallery retains two rows and the original preview interaction", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("#library?lang=en");
    const toggle = page.getByRole("button", { name: "More filters" });
    await toggle.tap();
    const choices = page.locator(".gallery-choice-strip").getByRole("button");
    await expect(choices).toHaveCount(6);
    const rows = await choices.evaluateAll((buttons) =>
      buttons.map((button) => ({
        y: button.getBoundingClientRect().y,
        height: button.getBoundingClientRect().height,
      })),
    );
    expect(new Set(rows.map((button) => button.y)).size).toBe(2);
    expect(rows.every((button) => button.height >= 44)).toBe(true);
    await toggle.tap();
    const previews = page.locator(".component-group .component-cover");
    await expect(previews).toHaveCount(12);
    await expect(previews.first()).toBeInViewport();
    const [first, second] = await Promise.all([
      previews.first().boundingBox(),
      previews.nth(1).boundingBox(),
    ]);
    expect(first.x).toBe(second.x);
    expect(second.y).toBeGreaterThan(first.y);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await toggle.tap();
    await page.locator("[data-gallery-choice=input]").tap();
    await toggle.tap();
    await page.locator("[name=q]").fill("validated form");
    const trigger = page.locator("[data-component-pick=antd-form]");
    await trigger.tap();
    const frame = page.frameLocator("#component-try-antd-form iframe");
    await frame.getByLabel("Username").fill("In-page example");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("button", { name: "More filters" }).tap();
    await expect(frame.getByLabel("Username")).toHaveValue("In-page example");

    const fullPreview = page.getByRole("link", { name: "Open full preview" });
    await fullPreview.tap();
    await expect(page.locator("#inspector")).toBeHidden();
    const viewer = page.frameLocator("#case-preview");
    const username = viewer.getByLabel("Username");
    await username.fill("Atlas preview");
    const remember = viewer.getByRole("checkbox").first();
    await remember.tap();
    await expect(remember).not.toBeChecked();
    await page.locator(".experience-actions [data-toggle-details]").tap();
    await expect(page.locator("#inspector")).toBeVisible();
    await page.locator(".inspector-close").tap();
    await expect(username).toHaveValue("Atlas preview");
    await expect(remember).not.toBeChecked();
    await page.locator(".viewer-leading [data-close-viewer]").tap();
    await expect(page.locator("[name=q]")).toHaveValue("validated form");
    await expect(page.locator("[data-gallery-choice=input]")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(fullPreview).toBeFocused();
  } finally {
    await context.close();
  }
});

test("Motion previews play in view and keep interactive components opt-in", async ({
  page,
}) => {
  await page.setViewportSize({ width: 960, height: 360 });
  await page.goto("#library?lang=en&purpose=effects");
  const card = page.locator('[data-resource="component:magicui-meteors"]');
  await card.locator(".component-cover").scrollIntoViewIfNeeded();
  const automatic = card.locator(".component-motion-preview");
  const trial = card.locator(".component-trial");
  await expect(automatic.locator('[data-state="ready"] iframe')).toHaveCount(1);
  await expect(trial.locator("iframe")).toHaveCount(0);
  await expect(page).toHaveURL(/purpose=effects$/);
  await expect(automatic.frameLocator("iframe").getByRole("button", { name: "Pause" })).toHaveCount(0);

  await card.getByRole("button", { name: "Pause motion preview" }).click();
  await expect(automatic.locator("iframe")).toHaveCount(0);
  await card.getByRole("button", { name: "Play motion preview" }).click();
  await expect(automatic.locator('[data-state="ready"] iframe')).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(automatic.locator("iframe")).toHaveCount(0);
  await card.locator(".component-cover").scrollIntoViewIfNeeded();
  await expect(automatic.locator('[data-state="ready"] iframe')).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(automatic.locator("iframe")).toHaveCount(0);
  await card.locator("[data-component-pick]").press("Enter");
  await expect(trial.locator('[data-state="ready"] iframe')).toHaveCount(1);
  await expect(trial.frameLocator("iframe").getByRole("button", { name: "Pause" })).toBeVisible();

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("#library?lang=en&q=border%20beam");
  const beam = page.locator('[data-resource="component:magicui-border-beam"]');
  await expect(beam.locator(".component-cover")).toBeVisible();
  await expect(beam.locator("iframe")).toHaveCount(0);
  await beam.locator("[data-component-pick]").press("Enter");
  await expect(beam.frameLocator("iframe").getByRole("textbox", { name: "Email" })).toBeVisible();
});

test("A single result stream loads more and restores independent trials and source focus", async ({
  page,
}) => {
  await page.goto("#library?lang=en");
  const groups = page.locator(".component-group");
  await expect(groups).toHaveCount(1);
  await expect(groups.locator("h2")).toHaveText("All components");
  const cards = groups.locator(".component-row");
  await expect(cards).toHaveCount(12);
  await expect(page.locator(".component-trial:not([data-direct]) iframe")).toHaveCount(0);
  await expect(
    groups.first().locator(".component-cover img").first(),
  ).toHaveAttribute("src", /assets\/previews\//);
  const more = groups.getByRole("button", { name: /Show more/ });
  await more.click();
  await expect(cards).toHaveCount(24);
  await expect(cards.nth(12)).toBeFocused();
  await page.locator("[data-advanced-filters]").click();
  await page.locator("[data-gallery-choice=input]").click();
  await expect(groups.locator("h2")).toHaveText("Input");
  await expect(page.locator("[data-component-pick=antd-table]")).toHaveCount(0);
  await page.locator("[data-gallery-choice=all]").click();
  await expect(page).not.toHaveURL(/purpose=/);

  const form = page.locator("[data-component-pick=antd-form]");
  await form.press("Enter");
  await expect(form).toHaveAttribute("aria-expanded", "true");
  const username = page
    .frameLocator("#component-try-antd-form iframe")
    .getByLabel("Username");
  await username.fill("Keep this input");

  const meter = page.locator("[data-component-pick=bencho-context-meter]");
  await meter.click();
  const bars = page
    .frameLocator("#component-try-bencho-context-meter iframe")
    .getByRole("button", { name: "Bar", exact: true });
  await bars.click();
  await expect(bars).toHaveAttribute("aria-pressed", "true");
  await expect(username).toHaveValue("Keep this input");
  await expect(page.locator(".component-trial:not([data-direct]) iframe")).toHaveCount(2);

  const slide = page.locator("[data-component-pick=bencho-slide-confirm]");
  await slide.scrollIntoViewIfNeeded();
  const top = (await slide.boundingBox()).y;
  await slide.click();
  await expect(slide).toHaveAttribute("aria-expanded", "true");
  expect(Math.abs((await slide.boundingBox()).y - top)).toBeLessThan(2);
  await expect(username).toHaveValue("Keep this input");
  await expect(bars).toHaveAttribute("aria-pressed", "true");
  await form.locator("[data-try-close]").click();
  await expect(form).toHaveAttribute("aria-expanded", "false");
  await expect(slide).toHaveAttribute("aria-expanded", "true");

  await page.locator("[name=q]").fill("validated form");
  await form.press("Enter");
  await expect(page).toHaveURL(/q=validated.*demo=antd-form/);
  await expect(form).toHaveAttribute("aria-expanded", "true");
  await expect(form).toBeFocused();
  const source = page.getByRole("link", { name: "View source" });
  await source.click();
  await expect(page).toHaveURL(/#component\/antd-form.*tab=code/);
  await expect(page.locator("#code-text")).not.toBeEmpty();
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(source).toBeFocused();
  await expect(form).toHaveAttribute("aria-expanded", "true");
});

test("The footer and gradient demos remain operable at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("#library?lang=en&purpose=navigation&demo=atlas-pattern-footer");
  const footer = page.frameLocator("#component-try-atlas-pattern-footer iframe");
  const nav = footer.getByRole("navigation", { name: "Footer navigation" });
  const explore = nav.getByText("Explore", { exact: true });
  const components = nav.getByRole("link", { name: "Components" });
  await expect(components).toBeVisible();
  await explore.press("Enter");
  await expect(components).toBeHidden();
  await explore.press("Space");
  const popupPromise = page.waitForEvent("popup");
  await components.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/#library\?lang=en/);
  await popup.close();

  await page.goto("#library?lang=en&purpose=effects&demo=atlas-pattern-gradient");
  const gradient = page.frameLocator("#component-try-atlas-pattern-gradient iframe");
  const backdrop = gradient.getByRole("region", { name: "Gradient in motion" });
  await expect(backdrop).toHaveAttribute("data-playing", "false");
  await gradient.getByLabel("Palette").selectOption("tide");
  await expect(backdrop).toHaveAttribute("data-palette", "tide");
  await gradient.getByRole("button", { name: "Play" }).click();
  await expect(backdrop).toHaveAttribute("data-playing", "true");
  await gradient.getByRole("button", { name: "Pause" }).click();
  await expect(backdrop).toHaveAttribute("data-playing", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test("Search suggestions and bilingual aliases find components in the existing result stream", async ({
  page,
}) => {
  await page.goto("#library?lang=en");
  const result = page.locator(".component-group");
  const icons = result.locator("[data-component-pick=tabler-icon-browser]");
  const commandButton = result.locator("[data-component-pick=cmdk-workspace-command]");
  await expect(result.locator(".component-trial:not([data-direct]) iframe")).toHaveCount(0);

  await icons.click();
  const trial = result.locator("#component-try-tabler-icon-browser");
  const input = trial.frameLocator("iframe").getByRole("searchbox", { name: "Search icons" });
  await input.fill("bell");
  await commandButton.click();
  const command = result.locator("#component-try-cmdk-workspace-command").frameLocator("iframe");
  await expect(command.getByRole("combobox")).toBeVisible();
  await expect(input).toHaveValue("bell");
  await trial.getByRole("link", { name: "View source" }).click();
  await expect(page.locator("#code-text")).toContainText("TablerIcons");
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(trial.getByRole("link", { name: "View source" })).toBeFocused();

  await page.locator("#filters input[name=q]").focus();
  await page.getByRole("button", { name: "Validated form", exact: true }).click();
  await expect(page).toHaveURL(/q=Validated\+form/);
  await expect(result.locator("h2")).toHaveText("Search results");
  await expect(result.locator(".component-row").first()).toHaveAttribute("data-component-pick", "antd-form");
  await expect(page.getByRole("searchbox", { name: "Search components" })).toBeFocused();
  await page.goto("#library?lang=zh-CN");
  for (const [query, match] of [
    ["表单校验", "antd-form"],
    ["数据表格", "antd-table"],
    ["选项卡", "beui-expandable-tabs"],
  ]) {
    await page.locator("#filters input[name=q]").fill("");
    await page.getByRole("button", { name: query, exact: true }).click();
    await expect(result.locator(".component-row").first()).toHaveAttribute("data-component-pick", match);
  }
});

test("Navigation and two-row purpose choices move the same spring marker", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("#library?lang=zh-CN");
  await page.locator("[data-advanced-filters]").click();
  for (const [group, target, axis] of [
    [".gallery-choice-strip", "[data-gallery-choice=effects]", "y"],
    [".market-navigation", "[data-primary-view=designs]", "x"],
  ]) {
    const selection = page.locator(group);
    await expect(selection.locator("[data-selection-marker]")).toBeVisible();
    const samples = await selection.evaluate(
      async (el, { target, axis }) => {
        const marker = el.querySelector("[data-selection-marker]");
        const position = () => marker.getBoundingClientRect()[axis];
        const button = el.querySelector(target);
        const start = position();
        const end = button.getBoundingClientRect()[axis];
        const positions = [];
        button.click();
        const deadline = performance.now() + 600;
        do {
          await new Promise(requestAnimationFrame);
          positions.push(position());
        } while (performance.now() < deadline);
        return {
          same: marker === el.querySelector("[data-selection-marker]"),
          positions,
          start,
          end,
        };
      },
      { target, axis },
    );
    expect(samples.same).toBe(true);
    expect(
      samples.positions.some(
        (position) =>
          position > samples.start + 2 && position < samples.end - 2,
      ),
    ).toBe(true);
    expect(Math.abs(samples.positions.at(-1) - samples.end)).toBeLessThan(1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("[data-primary-view=library]").click();
  const group = page.locator(".gallery-choice-strip");
  await group.locator("[data-gallery-choice=input]").click();
  await expect
    .poll(() =>
      group.evaluate((el) => {
        const active = el
          .querySelector('[aria-pressed="true"]')
          .getBoundingClientRect();
        const marker = el
          .querySelector("[data-selection-marker]")
          .getBoundingClientRect();
        return Math.max(
          Math.abs(active.x - marker.x),
          Math.abs(active.y - marker.y),
        );
      }),
    )
    .toBeLessThan(1);
});
