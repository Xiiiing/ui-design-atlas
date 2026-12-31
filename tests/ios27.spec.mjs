import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { collectionResources } from "../catalog.js";

const items = collectionResources("ios27");
const preview = (id) =>
  "examples/ui-market/index.html?embed=1&lang=en&item=ios27-" + id;

test("iOS 27 mobile trials, bilingual search and SwiftUI downloads", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  expect(items).toHaveLength(8);
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto(
    "#library?lang=zh-CN&platform=mobile&library=ios27&theme=dark",
  );
  await expect(page.locator(".component-row")).toHaveCount(items.length);
  for (const { id } of items) {
    const row = page.locator('[data-poster="' + id + '"]');
    await row.locator(".component-row").press("Enter");
    await expect(row.locator(".component-trial-stage")).toHaveAttribute(
      "data-state",
      "ready",
    );
    const demo = row.frameLocator("iframe");
    await expect(demo.locator(".ios-study")).toBeVisible();
    await expect(demo.locator("html")).toHaveClass(/dark/);
    const overflow = await demo.locator(".ios-study").evaluate((el) => {
      const box = el.getBoundingClientRect();
      return Math.max(
        el.scrollWidth - el.clientWidth,
        -box.left,
        box.right - innerWidth,
        -box.top,
        box.bottom - innerHeight,
      );
    });
    expect(overflow, id).toBeLessThanOrEqual(1);
    await row.locator("[data-try-close]").click();
  }
  await page.goto("#library?lang=en");
  const search = page.locator('#filters [name="q"]');
  await search.fill("SwiftUI");
  await expect(page.locator(".component-row")).toHaveCount(8);
  await search.fill("突出标签栏");
  await expect(page.locator(".component-name")).toHaveText([
    "iOS 27 Prominent tab bar",
  ]);
  await page.goto("#component/ios27-tab-bar?lang=en&tab=code");
  await page.getByRole("button", { name: "SwiftUI", exact: true }).click();
  await expect(page.locator(".variant-help")).toContainText("Xcode 27");
  await expect(page.locator(".code-integration")).toBeHidden();
  const swift = await readFile(
    "examples/ui-market/src/demos/ios27/TravelTabs.swift",
    "utf8",
  );
  await page.locator("[data-copy-code]").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(swift);
  const next = page.waitForEvent("download");
  await page.locator("[data-download-code]").click();
  const download = await next;
  expect(download.suggestedFilename()).toBe("TravelTabs.swift");
  expect(await readFile(await download.path(), "utf8")).toBe(swift);
  await page.getByRole("button", { name: "React", exact: true }).click();
  await expect(page.locator("#code-text")).toContainText("import { TabBar }");
  await expect(page.locator(".code-integration")).toBeVisible();
});

test("iOS 27 paired sources match the licensed entries delivered in each ZIP", async () => {
  for (const { id, files } of items) {
    const slug = "component-" + id;
    const manifest = JSON.parse(
      await readFile("dist/code/resources/" + slug + ".json", "utf8"),
    );
    expect(manifest.entryFiles).toEqual(files);
    expect(files[2]).toMatch(/\.swift$/);
    expect(manifest.files[files[2]]).toContain("import SwiftUI");
    expect(manifest.files["ATLAS-REUSE.md"]).toContain(files[2]);
    expect(manifest.files["licenses/ios27-LICENSE"]).toContain("Dcode Labs");
    for (const file of [
      ...files,
      "src/demos/ios27/glass.css",
      "licenses/ios27-LICENSE",
    ]) {
      const fromZip = execFileSync(
        "unzip",
        ["-p", "dist/downloads/resources/" + slug + ".zip", slug + "/" + file],
        { encoding: "utf8" },
      );
      expect(fromZip).toEqual(
        await readFile("examples/ui-market/" + file, "utf8"),
      );
      expect(manifest.files[file]).toEqual(fromZip);
    }
  }
});

test("Glass controls support keyboard, touch, text filtering and independent states", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 320, height: 480 },
  });
  try {
    await page.goto(preview("tab-bar"));
    await page.getByRole("tab", { name: "Explore" }).press("End");
    await expect(page.getByRole("tab", { name: "Trips" })).toBeFocused();
    await expect(page.getByRole("tabpanel")).toContainText("South Iceland");
    await page.getByRole("tab", { name: "Map" }).tap();
    await expect(page.getByRole("tabpanel")).toContainText("Lake Braies");
    await page.goto(preview("switch"));
    const primary = page.getByRole("switch").first();
    const haptics = page.getByRole("switch").last();
    await haptics.tap();
    await primary.press("Space");
    await expect(haptics).toBeDisabled();
    await primary.tap();
    await expect(haptics).toBeEnabled();
    await expect(haptics).toBeChecked();
    await page.goto(preview("slider"));
    const slider = page.getByRole("slider");
    await slider.press("ArrowRight");
    await expect(page.locator("output")).toContainText("43%");
    await slider.press("End");
    await expect(page.locator("output")).toContainText("100%");
    await page.goto(preview("segments"));
    await page.getByRole("tab", { name: "Week" }).press("ArrowLeft");
    await expect(page.getByRole("tabpanel")).toContainText("6,280");
    await page.goto(preview("buttons"));
    await page.getByRole("button", { name: "Like" }).tap();
    await page.getByRole("button", { name: "Add to album" }).tap();
    await expect(page.locator("button[aria-pressed=true]")).toHaveCount(2);
    await page.goto(preview("search"));
    const field = page.getByRole("searchbox");
    await field.fill("京都");
    await expect(page.getByRole("listitem")).toHaveText("Kyoto");
    await field.fill("  TOKYO ");
    await expect(page.getByRole("listitem")).toHaveText("Tokyo");
    await field.fill("London");
    await expect(page.getByRole("listitem")).toHaveText("No matching cities");
    await page.getByRole("button", { name: "Cancel" }).tap();
    await expect(page.getByRole("listitem")).toHaveCount(3);
  } finally {
    await page.close();
  }
});

test("Segmented tabs lift and track the mouse before committing a period in the gallery", async ({
  page,
}) => {
  await page.goto("#library?lang=zh-CN&demo=ios27-segments&library=ios27");
  const demo = page.frameLocator('[data-poster="ios27-segments"] iframe');
  const track = demo.getByRole("tablist");
  const week = demo.getByRole("tab", { name: "周" });
  const year = demo.getByRole("tab", { name: "年" });
  const chart = demo.getByRole("tabpanel");
  const lens = (property) =>
    track.evaluate(
      (el, name) => getComputedStyle(el, "::before")[name],
      property,
    );
  await week.hover();
  const box = await week.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.down();
  await expect
    .poll(async () => parseFloat(await lens("scale")))
    .toBeGreaterThan(1.1);
  await expect(week).toHaveCSS("outline-style", "none");
  await page.mouse.move(x + box.width * 0.4, y, { steps: 6 });
  await expect
    .poll(async () => parseFloat(await lens("translate")))
    .toBeCloseTo(140, -1);
  await page.mouse.move(x + box.width * 0.8, y, { steps: 6 });
  await expect(week).toHaveAttribute("aria-selected", "true");
  await expect(chart).toContainText("46,100");
  await page.mouse.up();
  await expect(year).toBeFocused();
  await expect(year).toHaveAttribute("aria-selected", "true");
  await expect(chart).toContainText("2,309,000");
  await expect.poll(() => lens("translate")).toBe("200%");
  await expect.poll(() => lens("scale")).toBe("none");

  await week.hover();
  await page.mouse.down();
  await page.mouse.move(x - box.width, y, { steps: 6 });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(year).toBeFocused();
  await expect(chart).toContainText("2,309,000");
  await week.click();
  await expect(chart).toContainText("46,100");
  await page.keyboard.press("ArrowRight");
  await expect(year).toBeFocused();
  await expect(year).toHaveCSS("outline-style", "solid");
});

test("Segmented tabs handle touch cancellation and release with reduced motion", async ({
  browser,
}) => {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 320, height: 480 },
    reducedMotion: "reduce",
  });
  try {
    await page.goto(preview("segments") + "&theme=dark");
    const track = page.getByRole("tablist");
    const chart = page.getByRole("tabpanel");
    const box = await track.boundingBox();
    const y = box.y + box.height / 2;
    const client = await page.context().newCDPSession(page);
    const touch = (type, x) =>
      client.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x === undefined ? [] : [{ x, y }],
      });
    for (const end of ["touchCancel", "touchEnd"]) {
      await touch("touchStart", box.x + box.width / 2);
      await touch("touchMove", box.x - 4);
      await expect
        .poll(() =>
          track.evaluate((el) => {
            const lens = getComputedStyle(el, "::before");
            return [lens.translate, lens.scale, lens.transitionProperty];
          }),
        )
        .toEqual(["0%", "1", "none"]);
      await expect(chart).toContainText("46,100");
      await touch(end);
      await expect(track).not.toHaveAttribute("data-dragging", "");
      await expect(track.locator(":focus")).toHaveCount(0);
      await expect(chart).toContainText(
        end === "touchCancel" ? "46,100" : "6,280",
      );
    }
    await page.getByRole("tab", { name: "Year" }).tap();
    await expect(chart).toContainText("2,309,000");
  } finally {
    await page.close();
  }
});

test("Modal cancellation, confirmation, undo, and sheet drag restore focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 500 });
  await page.goto(preview("alert"));
  const trigger = page.locator(".ios27-btn");
  await trigger.press("Enter");
  const modal = page.getByRole("alertdialog");
  await expect(modal.getByText("Cancel")).toBeFocused();
  await expect(modal).toHaveCSS("backdrop-filter", /blur/);
  await page.keyboard.press("Shift+Tab");
  await expect(modal.getByText("Delete", { exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await modal.getByText("Delete", { exact: true }).click();
  await expect(trigger).toHaveText("Undo");
  await trigger.click();
  await expect(trigger).toHaveText("Delete draft");
  await page.goto(preview("sheet"));
  await trigger.click();
  await page.getByRole("dialog").getByText("By name").click();
  await expect(trigger).toHaveText("By name");
  await trigger.click();
  const handle = page.locator(".ios27-sheet-handle");
  await handle.hover();
  const box = await handle.boundingBox();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 195, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveText("By name");
});
