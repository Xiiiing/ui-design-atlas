import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import resources from "../content/resources.json" with { type: "json" };

const galaxy = resources.filter((item) => item.sourceId === "galaxy");

test("Galaxy picks fit a short home screen and open a removable library filter", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("#home?lang=en");
  await page.evaluate(() => document.fonts.ready);
  const title = await page.locator(".home-hero h1").boundingBox();
  const intro = await page.locator(".home-intro").boundingBox();
  expect(title.y).toBeGreaterThanOrEqual(intro.y - 1);
  const link = page.locator(".home-galaxy");
  await expect(link).toBeInViewport({ ratio: 1 });
  await link.click();
  await expect(page).toHaveURL(/library=galaxy/);
  await expect(page.locator(".component-results-count")).toHaveText(
    "28 components",
  );
  await expect(page.locator(".component-row")).toHaveCount(12);
  await expect(page.locator(".component-cover").first()).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator(".component-motion-preview iframe")).toHaveCount(0);
  await page.locator("[data-remove-filter=library]").click();
  await expect(page.locator(".component-row")).toHaveCount(12);
  const search = page.locator("#filters [name=q]");
  await search.fill("Uiverse");
  await expect(page.locator(".component-results-count")).toHaveText(
    "28 components",
  );
  await expect(page.locator(".component-row")).toHaveCount(12);
  await search.fill("Nawsome");
  await expect(page.locator(".component-row")).toHaveCount(1);
  await expect(page.locator(".component-row")).toHaveAttribute(
    "data-component-pick",
    "galaxy-typewriter",
  );
});

test("Home trial links open the selected demo and preserve real switch state", async ({
  page,
}) => {
  await page.goto("#home?lang=zh-CN");
  await page
    .locator('.home-trials [data-poster="galaxy-sky-switch"] .wall-demo')
    .press("Enter");
  const row = page.locator('[data-poster="galaxy-sky-switch"]');
  const trigger = row.locator(".component-row");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const frame = row.frameLocator("iframe");
  const control = frame.getByRole("switch", { name: "夜间模式" });
  await control.press("Space");
  await expect(control).toBeChecked();
  await expect(frame.locator("#moon")).toHaveCSS("opacity", "1");
  await trigger.locator("[data-try-close]").click();
  await expect(control).toBeChecked();
  await control.click();
  await expect(frame.locator("#sun")).toHaveCSS("opacity", "1");
  await row.locator(".component-source").click();
  await expect(page.locator("#code-text")).toContainText("rishichawda");
});

test("Loading previews support reduced motion, explicit play and pause", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=en");
  await page
    .locator('.home-trials [data-poster="galaxy-typewriter"] .wall-demo')
    .click();
  const writer = page.frameLocator("#component-try-galaxy-typewriter iframe");
  const keys = writer.locator(".keyboard");
  await expect(keys).toHaveCSS("animation-play-state", "paused");
  await writer.getByRole("button", { name: "Play" }).click();
  await expect(keys).toHaveCSS("animation-play-state", "running");
  await writer.getByRole("button", { name: "Pause" }).click();
  await expect(keys).toHaveCSS("animation-play-state", "paused");
});

test("Each Galaxy ZIP works offline and carries the matching source and MIT notice", async ({
  page,
  request,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/^https?:/, (route) => {
    errors.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 290, height: 208 });
  for (const item of galaxy) {
    const name = "component-" + item.id;
    const response = await request.get("downloads/resources/" + name + ".zip");
    expect(response.ok()).toBe(true);
    const archive = testInfo.outputPath(name + ".zip");
    await writeFile(archive, await response.body());
    execFileSync("unzip", ["-q", archive, "-d", testInfo.outputDir]);
    const dir = testInfo.outputPath(name);
    const original = item.supportFiles.find((file) =>
      file.includes("/upstream/"),
    );
    expect(await readFile(path.join(dir, original), "utf8")).toBe(
      await readFile(path.join("examples/ui-market", original), "utf8"),
    );
    expect(
      await readFile(path.join(dir, "licenses/galaxy-LICENSE"), "utf8"),
    ).toContain("Copyright (c) 2023 Uiverse.io");
    await page.goto(
      pathToFileURL(path.join(dir, item.files[0])).href +
        "?lang=zh-CN&theme=dark",
    );
    await expect(page).toHaveTitle(item.name["zh-CN"]);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("#sample")).toBeVisible();
    if (item.id === "galaxy-tilt-card") {
      await page.locator(".card").focus();
      await expect(page.locator(".card")).toHaveCSS(
        "transform",
        "matrix(1, 0, 0, 1, 0, 0)",
      );
      await expect(page.locator(".card")).toBeInViewport({ ratio: 1 });
    }
    if (item.id === "galaxy-username") {
      await page.locator("label").click();
      const input = page.getByRole("textbox", { name: "用户名" });
      await expect(input).toBeFocused();
      await input.fill("atlas");
      await expect(input).toHaveValue("atlas");
    }
  }
  expect(errors).toEqual([]);
});

test("A phone defers distant cover requests and loads the current theme on scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("#library?lang=en&library=galaxy");
  const mosaic = page.locator('[data-poster="galaxy-mosaic"] img');
  await expect(mosaic).toHaveAttribute("data-deferred", "");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(mosaic).not.toHaveAttribute("src", /.+/);
  await mosaic.scrollIntoViewIfNeeded();
  await expect(mosaic).toHaveAttribute("src", /galaxy-mosaic-dark-[\w-]{12}\.webp$/);
  await expect(mosaic).toHaveAttribute("fetchpriority", "low");
  await expect
    .poll(() => mosaic.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("The neon grid responds to keyboard focus and honors reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("#home?lang=en");
  await page
    .locator('.home-trials [data-poster="galaxy-synthwave"] .wall-demo')
    .press("Enter");
  const demo = page.frameLocator("#component-try-galaxy-synthwave iframe");
  const grid = demo.locator(".crawl");
  await page.mouse.move(0, 0);
  await expect(grid).toHaveCSS("animation-play-state", "paused");
  const button = demo.getByRole("button", { name: "SYNTHWAVE" });
  await button.press("Space");
  await expect(button).toBeFocused();
  await expect(grid).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(grid).toHaveCSS("animation-name", "none");
});

test("The wall loads one sheet, pauses under the pointer and exposes save and source", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  const sheets = [];
  page.on("response", (res) => {
    if (/\/assets\/home\/galaxy(-light)?\.webp$/.test(res.url()))
      sheets.push([res.url().split("/").pop(), res.status()]);
  });
  await page.goto("#home?lang=en");
  const wall = page.locator(".home-trials");
  await expect(wall.locator(".wall-poster")).toHaveCount(24);
  await expect(wall.locator("iframe")).toHaveCount(0);
  await expect.poll(() => sheets).toEqual([["galaxy-light.webp", 200]]);
  const card = wall.locator("[data-poster=galaxy-saturn]");
  const hover = await page.evaluate(() => matchMedia("(hover: hover)").matches);
  await expect(card).toHaveCSS("animation-name", hover ? "wall-drift" : "none");
  await expect(card).toHaveCSS("animation-play-state", "running");
  const box = await card.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  if (hover) await expect(card).toHaveCSS("animation-play-state", "paused");
  await expect(card.locator("iframe.ready")).toHaveCount(1);
  await expect(wall.locator("iframe")).toHaveCount(1);
  const preview = card.frameLocator("iframe").locator("html");
  await expect(preview).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(preview).toHaveAttribute("data-theme", "dark");
  await expect.poll(() => sheets).toEqual([["galaxy-light.webp", 200], ["galaxy.webp", 200]]);
  await expect(card.locator(".wall-tools")).toContainText("@Lakshay-art");
  const save = card.locator("[data-save]");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  const pause = page.getByRole("button", { name: "Pause gallery" });
  if (hover) {
    await pause.click();
    await expect(card).toHaveCSS("animation-play-state", "paused");
  } else {
    await expect(pause).toBeHidden();
    await page.mouse.move(0, 0);
  }
  await expect(wall.locator("iframe")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(card).toHaveCSS("animation-name", "none");
  await card.locator(".wall-tools a").press("Enter");
  await expect(page.locator("#code-text")).toContainText("Lakshay-art");
});

test("Updating suggestions does not scan the document for shell controls", async ({ page }) => {
  await page.goto("#home?lang=en");
  const input = page.locator(".home-search input");
  const scans = await input.evaluate(async (el) => {
    const queryAll = document.querySelectorAll;
    let count = 0;
    document.querySelectorAll = function (selector) {
      if (selector.includes("data-shell-")) count++;
      return queryAll.call(this, selector);
    };
    try {
      for (const query of ["Da", "Dawn", "DawnUI", "按钮", ""]) {
        el.value = query;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      return count;
    } finally {
      document.querySelectorAll = queryAll;
    }
  });
  expect(scans).toBe(0);
  await input.fill("DawnUI");
  await expect(page.locator(".home-matches a").first()).toBeVisible();
});

test("Home waits for IME confirmation and opens only exact component names directly", async ({ page }) => {
  await page.goto("#home?lang=zh-CN");
  const input = page.locator(".home-search input");
  const results = page.locator(".home-matches");
  await input.fill("DawnUI");
  await expect(results).toBeVisible();
  await input.evaluate((el) => {
    el.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    el.value = "碎纸删除";
    el.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
    el.form.requestSubmit();
  });
  await expect(results).toBeHidden();
  await expect(page).toHaveURL(/#home/);
  await input.dispatchEvent("compositionend");
  await expect(results).toContainText("碎纸删除");
  for (const query of ["碎纸删除", "ＣＵＴ  room"]) {
    await input.fill(query);
    await input.press("Enter");
    await expect(page).toHaveURL(/#component\/dawnui-shred-to-delete/);
    await page.goBack();
  }
  await input.fill("DawnUI");
  await input.press("Enter");
  await expect(page).toHaveURL(/#library.*q=DawnUI/);
});

test("Home suggestions reach authors, designs, styles and prompt templates", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=zh-CN");
  const input = page.locator(".home-search input");
  const first = page.locator(".home-matches a").first();
  await input.fill("@Nawsome");
  await expect(first).toHaveAttribute("href", /galaxy-typewriter/);
  await input.press("ArrowDown");
  await expect(first).toBeFocused();
  await first.press("Escape");
  await expect(input).toBeFocused();
  await expect(first).toBeHidden();
  await input.fill("Agent 对话");
  await expect(first).toHaveAttribute("href", /screenbench-pureai-chat/);
  await input.fill("完整营销网站生成");
  await expect(first).toContainText("提示词");
  await input.press("Enter");
  await expect(page).toHaveURL(/guidance\/marketing-website/);
  await page.goBack();
  await page.locator('.style-paths a[href*="visual=technology"]').click();
  await expect(page.locator("[data-remove-filter=visual]")).toContainText(
    "科技感",
  );
  await expect(
    page.locator("[data-component-pick=galaxy-synthwave]"),
  ).toBeVisible();
});

test("Library sorts personal trials and sends the selected reference to the composer", async ({
  page,
}) => {
  await page.goto("#library?lang=en&library=galaxy&demo=galaxy-saturn");
  const trial = page.locator("#component-try-galaxy-saturn");
  await trial.locator("[data-save]").click();
  const sort = page.getByRole("combobox", { name: "Sort components" });
  const top = page.locator(".component-row").first();
  for (const name of ["Saved first", "Recent trials", "Most tried"]) {
    await sort.click();
    await page.getByRole("option", { name }).click();
    await expect(sort).toHaveText(name);
    await expect(sort).toBeFocused();
    await expect(top).toHaveAttribute("data-component-pick", "galaxy-saturn");
  }
  await trial.getByRole("link", { name: "Use in a prompt" }).click();
  await expect(page.locator("#prompt-composer [name=reference]")).toHaveValue(
    "component:galaxy-saturn",
  );
});

test("Phone defers the second chapter until navigation and allows horizontal browsing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("#home?lang=zh-CN");
  const screen = page.locator(".home-hero-device[data-position=current] img");
  const row = page.locator(".wall-row").first();
  await expect(row.locator("li").first()).toHaveCSS("animation-name", "none");
  await row.evaluate((node) => node.scrollBy(300, 0));
  await expect
    .poll(() => row.evaluate((node) => node.scrollLeft))
    .toBeGreaterThan(100);
  await expect(screen).not.toHaveAttribute("src", /.+/);
  await page.locator("[data-home-browse]").click();
  await expect(screen).toBeInViewport();
  await expect
    .poll(() => screen.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("Galaxy switches, search and range inputs support the keyboard in compact previews", async ({
  page,
}) => {
  await page.setViewportSize({ width: 290, height: 208 });
  for (const slug of [
    "mode",
    "menu",
    "player",
    "lever",
    "ivory",
    "spectrum",
    "glass-search",
  ]) {
    const item = galaxy.find((item) => item.id === "galaxy-" + slug);
    await page.goto(item.preview.url + "?lang=zh-CN&theme=dark");
    const control = page.locator("input");
    await control.focus();
    await expect(control).toBeFocused();
    await expect(control).toBeInViewport({ ratio: 0.99 });
    if (slug === "spectrum") {
      const value = await control.inputValue();
      await control.press("ArrowLeft");
      await expect(control).not.toHaveValue(value);
    } else if (slug === "glass-search") {
      await control.fill("Atlas");
      await expect(control).toHaveValue("Atlas");
    } else {
      const initial = await control.isChecked();
      await control.press("Space");
      await expect(control).toBeChecked({ checked: !initial });
    }
  }
});
