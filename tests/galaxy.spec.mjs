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
  await expect(page.locator(".component-row")).toHaveCount(8);
  await expect(page.locator(".component-cover").first()).toBeInViewport({
    ratio: 1,
  });
  await expect(page.locator(".component-motion-preview iframe")).toHaveCount(0);
  await page.locator("[data-remove-filter=library]").click();
  await expect(page.locator(".component-row")).toHaveCount(12);
  const search = page.locator("#filters [name=q]");
  await search.fill("Uiverse");
  await expect(page.locator(".component-row")).toHaveCount(8);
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
    .locator('.home-trials [data-poster="galaxy-sky-switch"] a')
    .click();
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
    .locator('.home-trials [data-poster="galaxy-typewriter"] a')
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
  await expect(mosaic).toHaveAttribute("src", /galaxy-mosaic-dark.png/);
  await expect
    .poll(() => mosaic.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("The neon grid responds to keyboard focus and honors reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("#home?lang=en");
  await page.locator('.home-trials [data-poster="galaxy-synthwave"] a').click();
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
