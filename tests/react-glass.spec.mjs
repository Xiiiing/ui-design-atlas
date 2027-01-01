import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { collectionResources } from "../catalog.js";

const groups = [
  ["react-glass", 12, "React 玻璃控件"],
  ["ios-interactions", 18, "iOS 交互"],
  ["ios-drag", 10, "跟手玻璃"],
];
const controls = ["onlymoein", "liquent", "bitoflab"];
const demo = (slug) =>
  "examples/ui-market/index.html?embed=1&lang=en&item=react-glass-" + slug;

for (const [collection, count, query] of groups) {
  test(
    collection +
      " opens every mobile trial and preserves the separate SwiftUI collection",
    async ({ page }) => {
      const examples = collectionResources(collection);
      expect(examples).toHaveLength(count);
      expect(collectionResources("ios27")).toHaveLength(8);
      const showAll = async () => {
        if (count > 12) {
          const more = page.locator("[data-more]");
          await expect(more).toContainText(`(${count - 12})`);
          await more.click();
        }
        await expect(page.locator(".component-row")).toHaveCount(count);
        for (const { id } of examples) {
          await expect(page.locator('[data-poster="' + id + '"]')).toHaveCount(1);
        }
      };
      await page.setViewportSize({ width: 320, height: 720 });
      await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
      await page.goto(
        "#library?lang=zh-CN&collection=" + collection + "&theme=dark",
      );
      await showAll();
      for (const { id } of examples) {
        const card = page.locator('[data-poster="' + id + '"]');
        await card.locator(".component-row").press("Enter");
        await expect(card.locator(".component-trial-stage")).toHaveAttribute(
          "data-state",
          "ready",
        );
        const stage = card.frameLocator("iframe").locator(".rg-stage");
        await expect(stage).toHaveAttribute("data-theme", "dark");
        const overflow = await stage.evaluate((node) => {
          const rect = node.getBoundingClientRect();
          return Math.max(
            -rect.left,
            -rect.top,
            rect.bottom - innerHeight,
            rect.right - innerWidth,
          );
        });
        expect(overflow, id).toBeLessThanOrEqual(1);
        await card.locator("[data-try-close]").click();
      }
      await page.goto("#library?lang=en");
      await page.locator("#filters [name=q]").fill(query);
      await showAll();
    },
  );
}

test("Each upstream segmented control lifts, follows the pointer, snaps and responds to arrows", async ({
  page,
}) => {
  await page.setViewportSize({ width: 400, height: 300 });
  for (const id of controls) {
    await page.goto(demo(id));
    const week = page.getByRole("radio", { name: "Week", exact: true });
    await expect(week).toBeChecked();
    const { x, y, width, height } = await week.boundingBox();
    const lens = page
      .getByRole("radiogroup")
      .locator(".lg-segmented-lens, .lq-tab-lens, .lg-segmented__indicator")
      .first();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    await page.mouse.move(x + width * 0.95, y + height / 2, { steps: 8 });
    await expect
      .poll(
        async () => {
          const rect = await lens.boundingBox();
          return !!rect && rect.x > x + 10 && rect.height > height;
        },
        { message: id },
      )
      .toBe(true);
    await page.mouse.move(x + width * 1.5, y + height / 2, { steps: 8 });
    await page.mouse.up();
    const year = page.getByRole("radio", { name: "Year" });
    await expect(year).toBeChecked();
    await expect(page.locator("output")).toContainText("7,214");
    await year.press("ArrowLeft");
    await expect(week).toBeChecked();
    await expect(page.locator("output")).toContainText("8,426");
  }
});

test("Three selectors commit the day on a phone swipe", async ({ browser }) => {
  const page = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 520 },
    reducedMotion: "reduce",
  });
  try {
    const client = await page.context().newCDPSession(page);
    for (const id of controls) {
      await page.goto(demo(id));
      const week = page.getByRole("radio", { name: "Week" });
      await expect(week).toBeChecked();
      const { x, y, width, height } = await week.boundingBox();
      const touch = (type, offset) =>
        client.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            offset === undefined
              ? []
              : [{ x: x + width * offset, y: y + height / 2 }],
        });
      await touch("touchStart", 0.5);
      for (const offset of [0.3, 0.1, -0.2, -0.5])
        await touch("touchMove", offset);
      await touch("touchEnd");
      await expect(page.getByRole("radio", { name: "Day" }), id).toBeChecked();
      await expect(page.locator("output")).toContainText("6,807");
    }
  } finally {
    await page.close();
  }
});

test("FreeDesignMD tabs, city search, toggle and range receive keyboard and pointer input", async ({
  page,
}) => {
  await page.goto(demo("tabs"));
  await page.getByRole("tab", { name: "Explore" }).press("End");
  await expect(page.getByRole("heading")).toHaveText("Saved");
  await page.getByRole("button", { name: "Search cities" }).click();
  await page.getByRole("searchbox").fill("Dali");
  await expect(page.locator(".rg-search p")).toHaveText("Dali");
  await page.getByRole("searchbox").press("Escape");
  await expect(page.getByRole("heading")).toHaveText("Saved");
  await page.goto(demo("switch"));
  const switches = page.getByRole("switch");
  await switches.first().click();
  await switches.last().press("Space");
  await expect(switches.first()).not.toBeChecked();
  await expect(switches.last()).toBeChecked();
  await page.goto(demo("slider"));
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.locator("output")).toHaveText("64%");
});

test("bitoflab range bounds, independent sliders, exposure and timer wheels update their values", async ({
  page,
}) => {
  await page.goto(demo("range"));
  const lower = page.getByRole("slider", { name: "Minimum" });
  await lower.press("ArrowRight");
  await expect(page.locator("output")).toHaveText("¥210 – ¥700");
  await expect(lower).toHaveAttribute("aria-valuemax", "650");
  await page.goto(demo("controls"));
  await page.getByRole("slider", { name: "Volume" }).press("ArrowUp");
  await expect(page.getByRole("slider", { name: "Volume" })).toHaveAttribute(
    "aria-valuenow",
    "39",
  );
  await expect(
    page.getByRole("slider", { name: "Brightness" }),
  ).toHaveAttribute("aria-valuenow", "67");
  await page.goto(demo("dial"));
  const dial = page.getByRole("slider");
  await dial.press("ArrowRight");
  await expect(dial).toHaveAttribute("aria-valuetext", "+0.6 EV");
  await page.goto(demo("timer"));
  const minutes = page.getByRole("listbox").last();
  await minutes.press("ArrowDown");
  await expect(minutes.getByRole("option", { selected: true })).toHaveText(
    "30",
  );
});

test("Liquent stepper respects its minimum and pager navigates between local forecasts", async ({
  page,
}) => {
  await page.goto(demo("stepper"));
  const minus = page.getByRole("button", { name: "Decrease" });
  await minus.click();
  await expect(minus).toBeDisabled();
  await expect(page.locator(".rg-row > output")).toHaveText("¥60");
  await page.goto(demo("pages"));
  await page.getByRole("button", { name: "Page 1 of 3" }).press("End");
  await expect(
    page.getByRole("button", { name: "Page 3 of 3" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".rg-weather strong")).toHaveText("Dali");
});

test("Glass ZIP entries and licenses match the source panel and installed versions", async () => {
  const packages = {
    onlymoein: "@onlymoein/liquidglass",
    liquent: "liquent",
    bitoflab: "@bitoflab/liquid-glass-react",
    dazecoop: "@dazecoop/liquid-glass",
    moerat: "@moerat/liquid-glass",
  };
  const pkg = JSON.parse(
    await readFile("examples/ui-market/package.json", "utf8"),
  );
  for (const { id, files, supportFiles, sourceId } of groups.flatMap(([id]) =>
    collectionResources(id),
  )) {
    const slug = "component-" + id;
    const manifest = JSON.parse(
      await readFile("dist/code/resources/" + slug + ".json", "utf8"),
    );
    expect(manifest.entryFiles).toEqual(files);
    if (sourceId in packages) {
      const name = packages[sourceId];
      expect(manifest.dependencies[name]).toBe(pkg.dependencies[name]);
    }
    const legal = ["licenses/" + sourceId + "-LICENSE"];
    if (sourceId === "liquent") legal.push("licenses/liquent-NOTICE");
    for (const file of [...files, ...supportFiles, ...legal]) {
      const zip = execFileSync(
        "unzip",
        ["-p", "dist/downloads/resources/" + slug + ".zip", slug + "/" + file],
        { encoding: "utf8" },
      );
      expect(zip).toBe(await readFile("examples/ui-market/" + file, "utf8"));
      expect(manifest.files[file]).toBe(zip);
    }
  }
});
