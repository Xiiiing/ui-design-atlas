import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import { findResource } from "../catalog.js";
import { coverURL } from "../preview-covers.js";
import {
  featuredComponents,
  directExamples,
  eagerCoverCount,
} from "../atlas/library-classification.js";

// Hold a response instead of using a machine-dependent millisecond deadline.
async function hold(page, pattern) {
  const gate = Promise.withResolvers();
  await page.route(pattern, async (route) => {
    await gate.promise;
    await route.continue();
  });
  return gate.resolve;
}

function requests(page) {
  const files = [];
  page.on("request", (request) => files.push(new URL(request.url()).pathname));
  return files;
}

test("Home starts just its own imports before the entry can execute", async ({
  page,
}) => {
  const { routes } = await (
    await page.request.get("script-budget.json")
  ).json();
  const expected = routes.find(({ views }) => views.includes("home")).files;
  expect(expected.length).toBeGreaterThan(0);
  const files = requests(page);
  const resume = await hold(page, "**/atlas-shell.js");
  try {
    await page.goto("#home?lang=en", { waitUntil: "commit" });
    await expect
      .poll(() =>
        files
          .filter((file) => /\/atlas-.*\.js$/.test(file))
          .map((file) => file.split("/").pop())
          .sort(),
      )
      .toEqual(["atlas-shell.js", ...expected].sort());
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(
      0,
    );
  } finally {
    resume();
  }
  await expect(page.locator(".home-search input")).toBeVisible();
  for (const name of expected)
    expect(files.filter((path) => path.endsWith("/" + name))).toHaveLength(1);
});

test("Direct library links start the correct posters without waiting for JS", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  const files = requests(page);
  const resume = await hold(page, "**/atlas-shell.js");
  const posters = () =>
    files.filter((file) => file.includes("/assets/previews/")).sort();
  try {
    await page.goto("#library?lang=zh-CN&library=ui-moments", {
      waitUntil: "commit",
    });
    const expected = featuredComponents
      .slice(0, eagerCoverCount)
      .map(
        (id) =>
          new URL(coverURL(findResource(id).cover, "dark"), page.url())
            .pathname,
      );
    await expect.poll(posters).toEqual(expected.sort());
    await expect(page.locator('link[rel="modulepreload"]')).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(page.locator(".component-row")).toHaveCount(12);
  await expect
    .poll(() =>
      page
        .locator(".component-cover img")
        .first()
        .evaluate((img) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(
    page.locator(".component-trial [data-state=ready] iframe").first(),
  ).toBeVisible();
  expect(posters()).toHaveLength(eagerCoverCount);
  const fonts = files.filter((path) => /geist.*woff2$/i.test(path));
  expect(new Set(fonts).size).toBe(1);
  expect(fonts[0]).toMatch(/Geist-latin-wght\.woff2$/);
  expect(files.some((file) => file.includes("/details/"))).toBe(false);
  await expect(page.locator(".component-trial iframe")).toHaveCount(1);
  await page
    .locator("#component-try-ui-moments-scrub-wave")
    .scrollIntoViewIfNeeded();
  await expect(
    page.locator(
      "#component-try-ui-moments-scrub-wave [data-state=ready] iframe",
    ),
  ).toBeVisible();
});

test("Home to library works before controls upgrade and preserves active fields and trials", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const files = requests(page);
  const resume = await hold(page, "**/atlas-controls-*.js");
  const order = page.locator("select#component-order");
  const bloom = page
    .frameLocator("#component-try-ui-moments-bloom-toggle iframe")
    .getByRole("switch");
  try {
    await page.goto("#home?lang=en", { waitUntil: "commit" });
    await expect(page.locator(".home-search input")).toBeVisible();
    await page
      .locator('.market-navigation [data-primary-view="library"]')
      .press("Enter");
    await expect(page.locator(".component-row")).toHaveCount(12);
    await expect(
      page.locator("#component-try-ui-moments-bloom-toggle [data-state=ready]"),
    ).toBeVisible();
    await expect(bloom).toBeChecked();
    await bloom.click();
    await expect(bloom).not.toBeChecked();
    await order.focus();
    await order.selectOption("recent");
    await expect(order).toBeFocused();
    expect(
      files.some((file) => /component-workbench|descriptions\.json/.test(file)),
    ).toBe(false);
  } finally {
    resume();
  }
  await expect(page.locator("#topbar .language-trigger")).toBeAttached();
  await expect(order).toBeFocused();
  await order.press("Tab");
  await expect(page.locator("#component-order-native")).toHaveValue("recent");
  await expect(bloom).not.toBeChecked();
});

test("A filtered gallery skips default posters and remains usable if controls fail", async ({
  page,
}) => {
  await page.route("**/atlas-controls-*.js", (route) => route.abort());
  const files = requests(page);
  await page.goto("#library?lang=en&library=galaxy");
  await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(0);
  await expect(page.locator(".component-row").first()).toBeVisible();
  expect(files.some((file) => file.includes("/component-ui-moments-"))).toBe(
    false,
  );
  await page.locator("#site-locale").selectOption("zh-CN");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.locator(".appearance-trigger").first().press("Enter");
  await expect(page.locator("html")).toHaveAttribute(
    "data-theme-preference",
    "light",
  );
  await page.locator("#filters [name=q]").fill("Nawsome");
  await expect(page.locator(".component-row")).toHaveCount(1);
  await expect(page.locator(".component-row")).toHaveAttribute(
    "data-component-pick",
    "galaxy-typewriter",
  );
  await page.locator(".component-row").press("Enter");
  await expect(
    page.locator("#component-try-galaxy-typewriter [data-state=ready] iframe"),
  ).toBeVisible();
});

test("The exhibition limits its initial covers and loads the new theme as slides enter", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("#designs?lang=en");
  const active = page.locator("[data-exhibit-slide][data-active] img");
  await expect(page.locator("[data-exhibit-slide] img[src]")).toHaveCount(3);
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(active).toHaveAttribute("src", /-dark\.png$/);
  await page.locator('[data-exhibit-step="1"]').press("Enter");
  await expect(page.locator("[data-exhibit-slide] img[src]")).toHaveCount(4);
  await page.setViewportSize({ width: 1440, height: 900 });
  const current = page.locator("[data-exhibit-slide] img:not([data-deferred])");
  await expect(current).toHaveCount(5);
  await expect
    .poll(() =>
      current.evaluateAll((images) =>
        images.every(
          (image) => image.src.endsWith("-dark.png") && image.naturalWidth > 0,
        ),
      ),
    )
    .toBe(true);
});

test("Only hosted direct trials inline their adapters, with source views and ZIPs intact", async ({
  request,
}) => {
  for (const id of directExamples) {
    const resource = findResource(id);
    const entry = resource.files[0];
    const file = "component-" + id;
    const original = await readFile("examples/ui-market/" + entry, "utf8");
    const response = await request.get(resource.preview.url);
    expect(response.ok()).toBe(true);
    const preview = await response.text();
    expect(preview).toContain("atlas:inline-ready");
    expect(preview).not.toMatch(/<script src=|<link rel="stylesheet"/);
    const code = await (
      await request.get("code/resources/" + file + ".json")
    ).json();
    expect(code.files[entry]).toBe(original);
    const archived = execFileSync(
      "unzip",
      ["-p", "dist/downloads/resources/" + file + ".zip", file + "/" + entry],
      { encoding: "utf8" },
    );
    expect(archived).toBe(original);
  }
});
