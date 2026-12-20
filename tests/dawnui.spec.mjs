import { expect, test } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";
import resources from "../content/resources.json" with { type: "json" };
import lock from "../examples/ui-market/sources.lock.json" with { type: "json" };

const dawn = resources.filter((item) => item.sourceId === "dawnui");
const notice =
  "Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)";

test("DawnUI search, library filter and narrow trials preserve the original demos", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("#library?lang=en");
  const search = page.locator('#filters [name="q"]');
  await search.focus();
  await page.locator(".library-search-suggestions").getByText("DawnUI").click();
  await expect(page.locator(".component-results-count")).toHaveText(
    "12 components",
  );
  await search.fill("碎纸删除");
  await expect(page.locator(".component-row")).toHaveCount(1);
  await expect(page.locator(".component-name")).toHaveText("Cut Room");
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await page.goto("#library?lang=zh-CN&library=dawnui&theme=dark");
  await expect(page.locator(".component-row")).toHaveCount(12);
  await expect(page.locator("#results iframe")).toHaveCount(0);
  for (const item of dawn) {
    const row = page.locator('[data-poster="' + item.id + '"]');
    await expect(row.locator(".component-origin")).toContainText(
      "仅限非商业使用",
    );
    await row.locator(".component-row").press("Enter");
    await expect(row.locator(".component-trial-stage")).toHaveAttribute(
      "data-state",
      "ready",
    );
    const doc = row.frameLocator("iframe");
    await expect(doc.locator("#slot")).toBeVisible();
    expect(
      await doc
        .locator("html")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
      item.id,
    ).toBeLessThanOrEqual(1);
    if (item.id === "dawnui-pull-cord") {
      const shade = doc.getByRole("button", { name: "吊灯开关" });
      await shade.click();
      await expect(shade).toHaveAttribute("aria-pressed", "false");
    }
    if (item.id === "dawnui-liquid-glass") {
      const tab = doc.getByRole("button", { name: "喜欢" });
      // Pointer gestures belong to the entire dock. Its buttons handle keyboard activation.
      const dock = doc.locator(".dock");
      const box = await dock.boundingBox();
      await dock.click({
        position: { x: box.width * 0.625, y: box.height / 2 },
      });
      await expect(tab).toHaveAttribute("aria-pressed", "true");
      const home = doc.getByRole("button", { name: "首页" });
      await home.press("Enter");
      await expect(home).toHaveAttribute("aria-pressed", "true");
    }
    await row.locator("[data-try-close]").click();
    await expect(row.locator("iframe")).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test("DawnUI hold to delete cancels on early release, finishes, and exposes the licensed source", async ({
  page,
}) => {
  await page.goto("#component/dawnui-shred-to-delete?lang=en");
  const demo = page.frameLocator("#case-preview");
  const button = demo.locator("button.pill");
  await expect(button).toBeVisible();
  await expect(page.locator(".viewer-load-state")).toBeHidden();
  await expect(page.locator("[data-preview-theme]")).toBeDisabled();
  await button.press("Space");
  await expect(button).toHaveText("按住删除");
  await button.focus();
  await page.keyboard.down("Space");
  await expect(button).toHaveText("正在粉碎");
  await expect(button).toHaveText("撤销删除");
  await page.keyboard.up("Space");
  await button.press("Space");
  await expect(button).toHaveText("按住删除");
  await page.locator('[data-full-tab][data-tab="code"]').click();
  await expect(page.locator("#code-text")).toContainText(notice);
  await expect(page.locator(".code-integration p").first()).toBeVisible();
  await expect(page.locator(".code-integration")).toContainText(
    "noncommercial use only",
  );
  await expect(page.locator(".code-actions a[download]")).toHaveCount(1);
});

test("DawnUI archives match pinned standalone sources, retain notices and work offline", async ({
  page,
  request,
}, testInfo) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(/^https?:/, (route) => {
    errors.push(route.request().url());
    return route.abort();
  });
  expect(dawn).toHaveLength(12);
  await page.setViewportSize({ width: 320, height: 480 });
  for (const item of dawn) {
    const slug = "component-" + item.id;
    const file = item.files[0];
    expect(
      lock.sources.dawnui.files.some(
        (pin) =>
          pin.original === file && item.sourceUrl.endsWith("/" + pin.upstream),
      ),
    ).toBe(true);
    const original = await readFile(
      path.join("examples/ui-market", file),
      "utf8",
    );
    expect(original).toContain(notice);
    const response = await request.get("downloads/resources/" + slug + ".zip");
    expect(response.ok()).toBe(true);
    const archive = testInfo.outputPath(slug + ".zip");
    await writeFile(archive, await response.body());
    execFileSync("unzip", ["-q", archive, "-d", testInfo.outputDir]);
    const dir = testInfo.outputPath(slug);
    const html = path.join(dir, file);
    expect(await readFile(html, "utf8")).toBe(original);
    expect(
      await readFile(path.join(dir, "licenses/dawnui-LICENSE"), "utf8"),
    ).toContain(notice);
    expect(await readFile(path.join(dir, "ATLAS-REUSE.md"), "utf8")).toContain(
      "PolyForm Noncommercial 1.0.0",
    );
    const source = await (
      await request.get("code/resources/" + slug + ".json")
    ).json();
    expect(source.files[file]).toBe(original);
    await page.goto(pathToFileURL(html).href);
    await expect(page.locator("#slot")).toBeVisible();
    await expect(
      page.locator("#slot").locator("button, svg, canvas").first(),
    ).toBeAttached();
  }
  expect(errors).toEqual([]);
  const project = execFileSync(
    "unzip",
    ["-Z1", "dist/downloads/ui-market.zip"],
    { encoding: "utf8" },
  );
  expect(project).not.toContain("/public/dawnui/");
  const { files } = await (await request.get("code/ui-market.json")).json();
  expect(
    Object.keys(files).some((file) => file.startsWith("public/dawnui/")),
  ).toBe(false);
});

test("Saved DawnUI previews mount without a bridge and fit the narrowest gallery", async ({
  page,
}) => {
  const ids = ["dawnui-glass-metrics", "dawnui-acrylic-orbit"];
  await page.addInitScript(
    (keys) =>
      localStorage.setItem("design-atlas-favorites", JSON.stringify(keys)),
    ids.map((id) => "component:" + id),
  );
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto("#favorites?lang=en");
  for (const id of ids) {
    const card = page.locator('[data-resource="component:' + id + '"]');
    await card.locator("[data-start-preview]").click();
    await expect(card).toHaveAttribute("data-preview-state", "ready");
    const html = card.frameLocator("iframe").locator("html");
    await expect
      .poll(() =>
        html.evaluate((el) => [
          el.scrollWidth - el.clientWidth,
          el.scrollHeight - el.clientHeight,
        ]),
      )
      .toEqual([0, 0]);
  }
});
