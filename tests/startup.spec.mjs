import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { expect, test } from "@playwright/test";
import { findResource, listedResources } from "../catalog.js";
import { cardCoverURL } from "../preview-covers.js";
import {
  designScope,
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
  const { files: expected, styles } = routes.find(({ views }) => views.includes("home"));
  expect(expected.length).toBeGreaterThan(0);
  expect(styles).toContain("home.css");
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
    await expect.poll(() => files.some((file) => file.endsWith("/home.css"))).toBe(true);
    await expect(page.locator('link[rel="prefetch"]')).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(page.locator(".home-search input")).toBeVisible();
  await expect(page.locator(".exhibit-gallery").first()).toHaveCSS("container-type", "inline-size");
  for (const name of expected)
    expect(files.filter((path) => path.endsWith("/" + name))).toHaveLength(1);
});

test("Direct library links start the correct posters without waiting for JS", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  const { files: budget } = await (
    await page.request.get("cover-budget.json")
  ).json();
  const files = requests(page);
  const resume = await hold(page, "**/atlas-shell.js");
  const releaseCovers = await hold(page, "**/assets/previews/*.webp");
  const hint = page.locator('link[rel="prefetch"][as="document"]');
  const posters = () =>
    files.filter((file) => file.includes("/assets/previews/")).sort();
  try {
    await page.goto("#library?lang=zh-CN&library=ui-moments", {
      waitUntil: "commit",
    });
    const expected = featuredComponents.slice(0, eagerCoverCount).map((id) => {
      const { cover } = findResource(id);
      const { version } = budget[cover];
      expect(version).toMatch(/^[\w-]{12}$/);
      return new URL(cardCoverURL(cover, "dark", version), page.url()).pathname;
    });
    await expect.poll(posters).toEqual(expected.sort());
    await expect(page.locator('link[rel="modulepreload"]')).toHaveCount(0);
    await expect(page.locator('script[type="application/json"][id^="atlas-catalog-"]')).toHaveCount(1);
    await expect(hint).toHaveCount(0);
    releaseCovers();
    await expect(hint).toHaveAttribute("href", /bloom-toggle\/index.html\?lang=zh-CN&theme=dark&/);
  } finally {
    releaseCovers();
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
  await expect(
    page.locator('.component-cover img[fetchpriority="high"]'),
  ).toHaveCount(eagerCoverCount);
  const fonts = files.filter((path) => /geist.*woff2$/i.test(path));
  expect(new Set(fonts).size).toBe(1);
  expect(fonts[0]).toMatch(/Geist-latin-wght\.woff2$/);
  expect(files.some((file) => file.includes("/details/"))).toBe(false);
  expect(files.some((file) => /\/atlas-catalog-[\w-]+\.json$/.test(file))).toBe(false);
  expect(files.some((file) => file.endsWith("/atlas-entry.js"))).toBe(false);
  await expect(page.locator(".component-trial iframe")).toHaveCount(1);
  const prefetched = await hint.evaluate((link) => link.href);
  await expect(page.locator(".component-trial iframe")).toHaveAttribute("src", prefetched);
  expect(files.filter((file) => file.endsWith(".css"))).toEqual([
    new URL("market.css", page.url()).pathname,
  ]);
  await page
    .locator("#component-try-ui-moments-scrub-wave")
    .scrollIntoViewIfNeeded();
  await expect(
    page.locator(
      "#component-try-ui-moments-scrub-wave [data-state=ready] iframe",
    ),
  ).toBeVisible();
});

test("The trial hint respects saved language, screen height and data saver", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("atlas-language", "en"));
  await page.setViewportSize({ width: 390, height: 844 });
  const resume = await hold(page, "**/atlas-shell.js");
  const hint = page.locator('link[rel="prefetch"][as="document"]');
  try {
    await page.goto("#library", { waitUntil: "commit" });
    await expect(hint).toHaveAttribute("href", /bloom-toggle\/index.html\?lang=en&/);
  } finally {
    resume();
  }
  await expect(page.locator(".component-trial iframe").first()).toHaveAttribute(
    "src", await hint.evaluate((link) => link.href),
  );
  await page.setViewportSize({ width: 390, height: 440 });
  await page.reload();
  await expect(hint).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", { value: { saveData: true } });
  });
  await page.reload();
  await expect(hint).toHaveCount(0);
  await expect(page.locator(".component-trial [data-state=ready] iframe").first()).toBeVisible();
});

test("A late cover cannot block the list or re-fetch a working preview", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const release = await hold(page, "**/assets/previews/*.webp");
  const hint = page.locator('link[rel="prefetch"]');
  const toggle = page.frameLocator("#component-try-ui-moments-bloom-toggle iframe").getByRole("switch");
  try {
    await page.goto("#library?lang=en", { waitUntil: "commit" });
    await expect(page.locator(".component-row")).toHaveCount(12);
    await expect(toggle).toBeChecked();
    await toggle.press("Space");
    await expect(toggle).not.toBeChecked();
    await expect(hint).toHaveCount(0);
  } finally {
    release();
  }
  await page.waitForLoadState("load");
  await page.locator(".component-cover img").first().evaluate(img => img.decode());
  await expect(hint).toHaveCount(0);
  await expect(toggle).not.toBeChecked();
});

test("Navigating away while posters load discards the pending hint", async ({ page }) => {
  const script = await hold(page, "**/atlas-shell.js");
  const covers = await hold(page, "**/assets/previews/*.webp");
  try {
    await page.goto("#library?lang=zh-CN", { waitUntil: "commit" });
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(2);
    await page.evaluate(() => history.replaceState(null, "", "#library?lang=en&library=galaxy"));
  } finally {
    script();
    covers();
  }
  await page.waitForLoadState("load");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator('link[rel="prefetch"]')).toHaveCount(0);
  await expect(page.locator(".component-row").first()).toBeVisible();
});

test("An older document gets only the matching catalog for the running module", async ({ page }) => {
  const files = requests(page);
  let expected;
  await page.route("**/ui-design-atlas/", async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /<script type="application\/json" id="(atlas-catalog-[\w-]+)">.*?<\/script>/s,
      (_, id) => {
        expected = id + ".json";
        return '<script type="application/json" id="atlas-catalog-stale">{}</script>';
      },
    );
    await route.fulfill({ response, body });
  });
  await page.goto("#library?lang=zh-CN");
  expect(expected).toBeTruthy();
  const count = listedResources.filter((resource) => !designScope(resource)).length;
  await expect(page.locator(".component-results-count")).toHaveText(`${count} 个组件`);
  await expect(page.locator(".component-row")).toHaveCount(12);
  await expect(page.frameLocator("#component-try-ui-moments-bloom-toggle iframe").getByRole("switch")).toBeChecked();
  expect(files.filter(file => file.endsWith(".json"))).toContain(new URL(expected, page.url()).pathname);
  expect(files.filter(file => file.includes("/atlas-catalog-"))).toHaveLength(1);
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
  await expect(page.locator('link[rel="prefetch"]')).toHaveCount(0);
  await expect(page.locator(".component-row").first()).toBeVisible();
  expect(files.some((file) => file.includes("/component-ui-moments-"))).toBe(
    false,
  );
  expect(files.some((file) => file.includes("/previews/cards-"))).toBe(false);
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
    expect(preview).toContain("Copyright");
    if (resource.sourceId === "ui-moments")
      expect(preview).toContain("Derived from guanmo-ai/ui-moments");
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

test("A late command preview cannot scroll a search suggestion out from under the pointer", async ({
  page,
}) => {
  const url = "**/ui-market/index.html?item=cmdk-workspace-command&*";
  const resume = await hold(page, url);
  const requested = page.waitForRequest(url);
  const trial = page.locator("#component-try-cmdk-workspace-command");
  try {
    await page.goto("#library?lang=en&demo=cmdk-workspace-command", {
      waitUntil: "commit",
    });
    await requested;
    await expect(page.locator("#topbar .language-trigger")).toBeAttached();
    await page.locator("#filters input[name=q]").focus();
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    const suggestion = page.getByRole("button", {
      name: "Validated form",
      exact: true,
    });
    await suggestion.hover();
    await page.mouse.down();
  } finally {
    resume();
  }
  await expect(trial.locator("[data-state=ready]")).toBeVisible();
  const menu = trial.frameLocator("iframe");
  await expect(menu.getByRole("option", { selected: true })).toHaveText(
    "New document",
  );
  const position = await page.evaluate(() => window.scrollY);
  await page.mouse.up();
  expect(position).toBe(0);
  await expect(page).toHaveURL(/q=Validated\+form/);
  await expect(page.locator("#filters input[name=q]")).toBeFocused();
});

test("A wide gallery only combines needed images, after the two critical preloads", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  const files = requests(page);
  const covers = () =>
    files.filter((file) => file.includes("/assets/previews/"));
  const resume = await hold(page, "**/atlas-shell.js");
  const images = page.locator(".component-cover img");
  try {
    await page.goto("#library?lang=en", { waitUntil: "commit" });
    await expect.poll(covers).toHaveLength(2);
    expect(covers().every((url) => url.endsWith(".webp"))).toBe(true);
  } finally {
    resume();
  }
  await expect
    .poll(() =>
      images.evaluateAll(
        (items) =>
          items.filter((img) => img.complete && img.naturalWidth).length,
      ),
    )
    .toBe(9);
  expect(covers().filter((file) => file.endsWith(".json"))).toHaveLength(1);
  expect(covers().length).toBeLessThanOrEqual(5);
  expect(
    covers().some((file) => file.includes("-dark-") || file.endsWith(".png")),
  ).toBe(false);
  await expect(
    page.locator('.component-cover img[fetchpriority="low"][src]'),
  ).toHaveCount(7);
  await expect(page.locator(".component-cover img[data-deferred]")).toHaveCount(
    3,
  );
  await expect(page.locator("#topbar .language-trigger")).toBeAttached();
  const preview = files.findIndex((file) =>
    file.endsWith("/bloom-toggle/index.html"),
  );
  const controls = files.findIndex((file) => file.includes("/atlas-controls-"));
  expect(preview).toBeGreaterThan(0);
  expect(controls).toBeGreaterThan(preview);
  expect(files.some((path) => path.endsWith("/logo-reverse.svg"))).toBe(false);
});

test("A slow cover pack paints in order and a stall retries only missing images", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  const { packs, files } = await (await request.get("cover-budget.json")).json();
  const values = await (await request.get(packs.light.file)).json();
  const downloads = requests(page);
  // Control delivery over a real socket so the browser reads an open response.
  const connection = Promise.withResolvers();
  const server = createServer((_, response) => {
    response.writeHead(200, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    });
    response.write("[");
    connection.resolve(response);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const url = `http://127.0.0.1:${server.address().port}/pack`;
    await page.route("**/assets/previews/cards-*.json", (route) =>
      route.fulfill({ status: 302, headers: { Location: url } }),
    );
    await page.clock.install();
    await page.goto("#library?lang=en", { waitUntil: "commit" });
    const response = await connection.promise;
    const completed = page.locator(
      '.component-cover img[src^="data:image/webp"]',
    );
    for (const [i, value] of values.slice(0, -1).entries()) {
      response.write(JSON.stringify(value) + ",");
      await expect(completed).toHaveCount(i + 1);
      const image = page.locator(`img[data-cover="${packs.members[i]}"]`);
      await image.evaluate((img) => img.decode());
      expect(await image.getAttribute("src")).toBe(
        "data:image/webp;base64," + value,
      );
      await page.clock.fastForward(2200);
    }
    // More than eight seconds total, but the last chunk is still recent.
    const paths = packs.members.map((cover) =>
      cardCoverURL(cover, "light", files[cover].version).slice(1),
    );
    const retries = () =>
      downloads.flatMap((file) => paths.filter((path) => file.endsWith(path)));
    expect(retries()).toEqual([]);
    await page.clock.fastForward(4000);
    await expect.poll(retries).toEqual([paths.at(-1)]);
    await page.locator(".component-cover img[src]").evaluateAll((images) =>
      Promise.all(images.map((img) => img.decode())),
    );
    await expect(completed).toHaveCount(values.length - 1);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test("A truncated cover pack keeps its first image and discards the partial one", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  const { packs } = await (await request.get("cover-budget.json")).json();
  const body = await (await request.get(packs.light.file)).text();
  await page.route("**/assets/previews/cards-*.json", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: body.slice(0, body.indexOf(",") + 50),
    }),
  );
  await page.goto("#library?lang=zh-CN");
  for (const [index, cover] of packs.members.entries()) {
    const image = page.locator(`img[data-cover="${cover}"]`);
    await expect(image).toHaveAttribute(
      "src",
      index ? /\.webp$/ : /^data:image\/webp/,
    );
    await image.evaluate((img) => img.decode());
  }
});

test("Failed groups fall back to individual files, then PNGs without retry loops", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const files = requests(page);
  await page.route("**/assets/previews/cards-*.json", (route) =>
    route.fulfill({ status: 404, body: "missing" }),
  );
  await page.route("**/assets/previews/component-*.webp", (route) =>
    route.fulfill({ contentType: "image/webp", body: "corrupt" }),
  );
  await page.goto("#library?lang=zh-CN");
  await expect
    .poll(() =>
      page
        .locator(".component-cover img")
        .evaluateAll(
          (images) =>
            images.filter(
              (img) =>
                img.complete && img.naturalWidth && img.src.endsWith(".png"),
            ).length,
        ),
    )
    .toBe(9);
  expect(
    files.filter((file) => file.includes("/previews/cards-")),
  ).toHaveLength(1);
  expect(files.filter((file) => file.endsWith(".png"))).toHaveLength(9);
  await expect(
    page.locator("#component-try-ui-moments-bloom-toggle [data-state=ready]"),
  ).toBeVisible();
});

test("A delayed light response cannot replace the newly selected dark covers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  const resume = await hold(page, "**/assets/previews/cards-light-*.json");
  const pending = page.waitForRequest("**/assets/previews/cards-light-*.json");
  const picture = page.locator('[data-poster="bencho-context-meter"] img');
  let dark;
  try {
    await page.goto("#library", { waitUntil: "commit" });
    await pending;
    // A stalled poster group must not block native control enhancement.
    await expect(page.locator("#topbar .language-trigger")).toBeAttached();
    await page.emulateMedia({ colorScheme: "dark" });
    await expect
      .poll(() =>
        picture.evaluate(
          (img) =>
            img.src.startsWith("data:image/webp") &&
            img.complete &&
            img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    dark = await picture.getAttribute("src");
  } finally {
    resume();
  }
  await (await pending).response().then((response) => response.finished());
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
  expect((await picture.getAttribute("src")) === dark).toBe(true);
  await expect(page.locator(".component-cover img").first()).toHaveAttribute(
    "src",
    /-dark-[\w-]+\.webp$/,
  );
});

test("Native controls upgrade even when the first preview never arrives", async ({
  page,
}) => {
  const resume = await hold(page, "**/bloom-toggle/index.html*");
  try {
    await page.goto("#library", { waitUntil: "commit" });
    await expect(page.locator(".component-row")).toHaveCount(12);
    await expect(page.locator("#topbar .language-trigger")).toBeAttached();
    await expect(
      page.locator(
        "#component-try-ui-moments-bloom-toggle [data-state=loading]",
      ),
    ).toBeAttached();
  } finally {
    resume();
  }
  await expect(
    page.locator("#component-try-ui-moments-bloom-toggle [data-state=ready]"),
  ).toBeVisible();
});

test("Home warms only the shared first cover and respects data saver", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("#home?lang=zh-CN");
  const dial = page.locator('[data-poster="ui-moments-detent-dial"] img');
  await expect(dial).toHaveAttribute("src", /-dark-[\w-]+\.webp$/);
  await expect(dial).toHaveAttribute("fetchpriority", "low");
  await expect(page.locator(".home-sample img[src]")).toHaveCount(1);
  const src = await dial.getAttribute("src");
  await page
    .locator('.market-navigation [data-primary-view="library"]')
    .press("Enter");
  await expect(page.locator(".component-cover img").first()).toHaveAttribute(
    "src",
    src,
  );
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
    });
    window.requestIdleCallback = (callback) => setTimeout(callback, 0);
  });
  await page.goto("about:blank");
  await page.goto("#home?lang=zh-CN");
  await expect(dial).toBeAttached();
  await page.evaluate(
    () => new Promise((resolve) => requestIdleCallback(resolve)),
  );
  await expect(page.locator(".home-sample img[src]")).toHaveCount(0);
});

test("A short desktop does not request a group containing distant posters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 580 });
  const files = requests(page);
  await page.goto("#library?lang=zh-CN");
  const meter = page.locator('[data-poster="bencho-context-meter"] img');
  await expect(meter).toHaveAttribute("src", /\.webp$/);
  await expect
    .poll(() => meter.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
  const distant = page.locator('[data-poster="tabler-icon-browser"] img');
  await expect(distant).toHaveAttribute("data-deferred", "");
  expect(files.some((file) => file.includes("/previews/cards-"))).toBe(false);
  await distant.scrollIntoViewIfNeeded();
  await expect(distant).toHaveAttribute("src", /\.webp$/);
  await expect
    .poll(() => distant.evaluate((img) => img.naturalWidth))
    .toBeGreaterThan(0);
  expect(files.some((file) => file.includes("/previews/cards-"))).toBe(false);
});

test("A late enhancement keeps both rows of phone filters and the reading position", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const resume = await hold(page, "**/atlas-controls-*.js");
  const toolbar = page.locator(".gallery-toolbar");
  let height;
  try {
    await page.goto(
      "#library?lang=zh-CN&source=open-source&style=motion-neutral",
      { waitUntil: "commit" },
    );
    const buttons = page.locator(".gallery-choice-strip [data-gallery-choice]");
    await expect(buttons).toHaveCount(6);
    await page.evaluate(() => document.fonts.ready);
    const rows = await buttons.evaluateAll(
      (buttons) => new Set(buttons.map((button) => button.offsetTop)).size,
    );
    expect(rows).toBe(2);
    height = (await toolbar.boundingBox()).height;
    await page.evaluate(() => scrollTo(0, 550));
    await expect(page.locator("#topbar")).toHaveClass("is-compact");
  } finally {
    resume();
  }
  await expect(
    page.locator(
      '[data-shell-mounted="selection"][data-shell-key="gallery-purpose"]',
    ),
  ).toBeVisible();
  expect((await toolbar.boundingBox()).height).toBe(height);
  expect(await page.evaluate(() => scrollY)).toBe(550);
});
