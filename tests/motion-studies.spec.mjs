import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { collectionResources, resourcePreview } from "../catalog.js";

const studies = collectionResources("motion-studies");
const example = (slug) =>
  studies.find((r) => r.id === "motion-studies-" + slug);
const open = (page, slug) =>
  page.goto(resourcePreview(example(slug), "en", "light"));

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
});

test("Motion Studies are discoverable, with operable narrow trials and local source", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("#library?lang=zh-CN&library=motion-studies");
  await expect(page.locator(".component-row")).toHaveCount(12);
  await page.locator("[data-more]").click();
  await expect(page.locator(".component-row")).toHaveCount(15);
  for (const r of studies) {
    const row = page.locator('[data-poster="' + r.id + '"]');
    await row.locator(".component-row").press("Enter");
    await expect(row.locator(".component-trial-stage")).toHaveAttribute(
      "data-state",
      "ready",
    );
    const frame = row.frameLocator("iframe");
    await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(frame.locator("#stage")).toBeVisible();
    expect(
      await frame
        .locator("html")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
      r.id,
    ).toBeLessThanOrEqual(1);
    if (r === example("members")) {
      await frame.locator("#peek").press("Enter");
      await frame.locator("#members button").last().click();
      await frame.locator("#enter").press("Escape");
      await expect(frame.locator("#peek")).toBeFocused();
      await frame.locator("#peek").press("Enter");
      await expect(frame.locator("#members button").last()).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
    await row.locator("[data-try-close]").click();
  }
  await page.locator('#filters [name="q"]').fill("halfxai");
  await expect(page.locator(".component-row")).toHaveCount(2);
  await page.goto("#component/motion-studies-search?lang=en&panel=details");
  const frame = page.frameLocator("#case-preview");
  await expect(page.locator(".provenance a[href*='x.com/']")).toHaveAttribute(
    "href",
    example("search").originalUrl,
  );
  await page.getByRole("button", { name: "Close details" }).click();
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator("[data-preview-theme]").click();
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("tab", { name: "Code", exact: true }).click();
  await expect(page.locator("#code-text")).toContainText(
    example("search").originalUrl,
  );
});

test("Tall studies open a usable canvas from a phone-sized Explore card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [slug, action] of [
    ["posters", "#index"],
    ["product", "#change"],
  ]) {
    const r = example(slug);
    await page.goto(`#components?lang=en&q=${encodeURIComponent(r.name.en)}`);
    const card = page.locator(`[data-resource="component:${r.id}"]`);
    await expect(card).toHaveAttribute("data-experience", "canvas");
    await card.locator(".asset-cover-link").click();
    const control = page.frameLocator("#case-preview").locator(action);
    await control.press("Enter");
    await expect(control).toHaveAttribute("aria-pressed", "true");
  }
});

test("Each archive matches the live files, keeps attribution and works offline", async ({
  page,
  request,
}, info) => {
  expect(studies).toHaveLength(15);
  expect(new Set(studies.map((r) => r.originalUrl)).size).toBe(9);
  await page.setViewportSize({ width: 320, height: 680 });
  const failures = [];
  page.on("requestfailed", (req) => failures.push(req.url()));
  await page.route(/^https?:/, (route) => route.abort());
  for (const r of studies) {
    const slug = "component-" + r.id;
    const zip = await request.get("downloads/resources/" + slug + ".zip");
    expect(zip.ok()).toBe(true);
    const archive = info.outputPath(slug + ".zip");
    await writeFile(archive, await zip.body());
    const files = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" })
      .trim()
      .split("\n");
    const expected = [...r.files, ...r.supportFiles, "ATLAS-REUSE.md"];
    expect(files.sort()).toEqual(expected.map((f) => slug + "/" + f).sort());
    execFileSync("unzip", ["-q", archive, "-d", info.outputDir]);
    for (const file of [...r.files, ...r.supportFiles]) {
      const actual = await readFile(info.outputPath(slug, file));
      expect(
        actual.equals(await readFile("examples/ui-market/" + file)),
        file,
      ).toBe(true);
    }
    const entry = info.outputPath(slug, r.files[0]);
    expect(await readFile(entry, "utf8")).toContain(r.originalUrl);
    expect(r.supportFiles).toContain("licenses/atlas-compositions-LICENSE");
    await page.goto(pathToFileURL(entry).href + "?lang=en&theme=dark");
    await expect(page).toHaveTitle(r.name.en);
    await expect(page.locator("#stage")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.locator("button").first().press("Enter");
  }
  expect(failures).toEqual([]);
});

test("Search cancels in place and the film pauses without stretching its cover", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 520 });
  await open(page, "search");
  await page.keyboard.press("/");
  await expect(page.locator("#query")).toBeFocused();
  await page.locator("#query").fill("cable");
  await page.keyboard.press("Enter");
  await expect(page.locator("#place")).toContainText("Cable car");
  await expect(page.locator("#show")).toBeFocused();
  await page.keyboard.press("/");
  await page.locator("#query").fill("no match");
  await expect(page.locator("#answers")).toContainText("No matches");
  await page.keyboard.press("Escape");
  await expect(page.locator("#show")).toBeFocused();
  await expect(page.locator("#serial")).toHaveText("02 / 04");
  await open(page, "player");
  const art = page.locator("#art");
  const initial = await art.boundingBox();
  await art.click();
  await expect
    .poll(async () => (await page.locator("#shell").boundingBox()).width)
    .toBeGreaterThan(273);
  expect((await art.boundingBox()).width).toBe(initial.width);
  await page.locator("#start").click();
  await expect(page.locator("#time")).toContainText("0:05");
  await page.keyboard.press("Escape");
  await expect(art).toBeFocused();
  await expect(page.locator("#details")).toHaveAttribute("inert", "");
  await expect(page.locator("#start")).toHaveAccessibleName("Play film");
});

test("Fast slide changes, poster layouts and product framing preserve selection", async ({
  page,
}) => {
  await open(page, "slides");
  await page.locator("#next").press("Enter");
  await page.locator("#next").press("Enter");
  await expect(page.locator("#spoken")).toContainText("Cable car");
  await page.locator("#love").click();
  await page.locator("#prev").click();
  await page.locator("#next").click();
  await expect(page.locator("#love")).toHaveAttribute("aria-pressed", "true");
  await open(page, "posters");
  await page.locator("#index").click();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#where")).toHaveText("09 / 12");
  await expect
    .poll(
      async () =>
        await page
          .locator("#canvas")
          .evaluate((el) => el.style.getPropertyValue("--frame")),
    )
    .toBe("1");
  await page.locator(".poster").nth(6).click();
  await expect(page.locator("#arc")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#label")).toHaveText("Tilt");
  await page.setViewportSize({ width: 320, height: 460 });
  await open(page, "product");
  await page.locator("#versions button").last().click();
  await page.locator("#save").click();
  await page.locator("#change").click();
  await expect(page.locator("#change")).toContainText("Specs");
  await expect(page.locator("#save")).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#cost")).toHaveText("¥ 1,090");
  await page.reload();
  await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "false");
  await page.locator("#versions button").last().click();
  await expect(page.locator("#save")).toHaveAttribute("aria-pressed", "true");
});

test("Local saves are reversible and denied storage never signals success", async ({
  page,
}) => {
  await open(page, "pass");
  await page.locator("#save").click();
  await expect(page.locator("#mark")).toHaveCSS("opacity", "1");
  await page.reload();
  await expect(page.locator("#state")).toHaveText("Pass saved in this browser");
  await page.locator("#save").click();
  await expect(page.locator("#mark")).toHaveCSS("opacity", "0");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("Denied");
    };
  });
  await page.locator("#save").click();
  await expect(page.locator("#save")).toHaveText("Retry");
  await expect(page.locator("#state")).toContainText("Allow local storage");
});

test("Dial copy locks its value while adjustments continue, with manual fallback", async ({
  page,
}) => {
  await open(page, "dial");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText(text) {
          return new Promise((resolve) => {
            window.confirmCopy = () => {
              window.received = text;
              resolve();
            };
          });
        },
      },
    }),
  );
  await page.locator("#control").press("End");
  await page.locator("#copy").click();
  await page.locator("#control").press("ArrowDown");
  await page.evaluate(() => window.confirmCopy());
  expect(await page.evaluate(() => window.received)).toBe("100%");
  await expect(page.locator("#announce")).toHaveText("Copied 100%");
  await expect(page.locator("#control")).toHaveAttribute("aria-valuenow", "99");
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Denied"));
  });
  await page.locator("#copy").click();
  await expect(page.locator("#manual input")).toHaveValue("99%");
});

test("Batch rendering pauses before completion and exports a real sheet", async ({
  page,
}) => {
  await page.clock.install();
  await open(page, "prints");
  await page.locator("#act").click();
  await page.locator("#act").click();
  const count = await page.locator("#rail").getAttribute("aria-valuenow");
  await page.clock.runFor(850);
  await expect(page.locator("#rail")).toHaveAttribute("aria-valuenow", count);
  await expect(page.locator("#dl")).toBeHidden();
  await page.locator("#act").click();
  await page.clock.runFor(4000);
  await expect(page.locator("#rail")).toHaveAttribute("aria-valuenow", "25");
  await expect(page.locator("#pct")).toHaveText("100%");
  const download = page.waitForEvent("download");
  await page.locator("#dl").click();
  const bytes = await readFile(await (await download).path());
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([
    1580, 1860,
  ]);
});

test("Curve, focus, settings, data and text controls work with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "easing");
  await page.locator("#graph button").first().press("ArrowRight");
  await expect(page.locator("output")).toContainText("0.29");
  await page.locator("#reset").click();
  await expect(page.locator("output")).toContainText("0.24");
  await open(page, "week");
  await page.locator(".days button").nth(4).press("ArrowRight");
  await expect(page.locator("output")).toContainText("Sat");
  await open(page, "controls");
  await page.getByRole("button", { name: "Flight" }).click();
  await expect(page.getByRole("button", { name: "Wi-Fi" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator("input").first().press("Home");
  await expect(page.locator("output").first()).toHaveText("0%");
  await open(page, "revenue");
  await page.locator("select").selectOption({ index: 1 });
  await expect(page.locator("#plot button")).toHaveCount(12);
  await page.locator("#plot button").first().click();
  await expect(page.locator("output")).toHaveText("$6,820");
  await expect(page.locator("strong")).toHaveText("");
  await open(page, "storage");
  await page.getByRole("button", { name: "Shared" }).click();
  await expect(page.locator("strong")).toHaveText("35%");
  await open(page, "type");
  await page.locator("textarea").fill("Hello");
  await page.getByRole("button", { name: "Bold" }).click();
  await expect(page.locator("textarea")).toHaveCSS("font-weight", "700");
  await page.locator("#reset").click();
  await expect(page.locator("textarea")).toHaveValue("Hello");
  await expect(page.locator("textarea")).toHaveCSS("font-weight", "400");
});
