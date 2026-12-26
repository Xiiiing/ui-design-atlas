import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import {
  collectionResources,
  findResource,
  resourcePreview,
} from "../catalog.js";
import { gallery } from "../examples/ui-moments/src/catalog.mjs";
import delivery from "../content/delivery-files.json" with { type: "json" };

const id = (sample) => "ui-moments-" + sample;
const resource = (sample) => findResource(id(sample), "component");
const demo = (sample, theme = "light") =>
  resourcePreview(resource(sample), "en", theme);
const trigger = (sample) => `[data-component-pick="${id(sample)}"]`;

// UI Moments ships English React examples inside a bilingual Atlas shell.
// Visit each real entry under the production base path, including the secondary index.
for (const [lang, theme, width, height] of [
  ["en", "light", 720, 520],
  ["zh-CN", "dark", 320, 380],
]) {
  for (let start = 0; start < gallery.length; start += 40) {
    const batch = gallery.slice(start, start + 40);
    test(`React examples mount locally and fit the ${theme} viewport (${start + 1}–${start + batch.length})`, async ({
      page,
      baseURL,
    }) => {
      test.setTimeout(100000);
      await page.setViewportSize({ width, height });
      await page.emulateMedia({
        colorScheme: theme,
        reducedMotion: theme === "dark" ? "reduce" : "no-preference",
      });
      const problems = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
      });
      page.on("response", (res) => {
        if (res.status() >= 400) problems.push(res.status() + " " + res.url());
      });
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (
          /^https?:$/.test(url.protocol) &&
          url.origin !== new URL(baseURL).origin
        ) {
          problems.push(url.href);
          return route.abort();
        }
        return route.continue();
      });
      for (const item of batch) {
        await page.goto(
          resourcePreview(findResource(item.id, "component"), lang, theme),
        );
        const root = page.locator("html");
        await expect(root, item.id).toHaveAttribute(
          "data-atlas-state",
          "ready",
        );
        await expect(root, item.id).toHaveAttribute("data-theme", theme);
        await expect(root, item.id).toHaveAttribute("lang", "en");
        if (theme === "dark")
          await expect(root, item.id).toHaveAttribute(
            "data-gallery-active",
            "false",
          );
        const stage = page.locator(
          item.library === "fluent" ? "#demo .demo-stage" : "#sample .stage",
        );
        await expect
          .poll(
            () =>
              stage.evaluate((el) => {
                const preview = el.querySelector(".showcase") || el;
                const visible = [...preview.querySelectorAll("*")].some(
                  (node) => {
                    const box = node.getBoundingClientRect();
                    return (
                      box.width > 3 &&
                      box.height > 3 &&
                      box.bottom > 0 &&
                      box.top < innerHeight &&
                      node.checkVisibility({
                        opacityProperty: true,
                        visibilityProperty: true,
                      })
                    );
                  },
                );
                return {
                  visible,
                  fits:
                    document.documentElement.scrollWidth <= innerWidth + 1 &&
                    el.scrollWidth <= el.clientWidth + 1,
                };
              }),
            { message: item.id },
          )
          .toEqual({ visible: true, fits: true });
        expect(problems, item.id).toEqual([]);
      }
    });
  }
}

test("The three upstream collections paginate without losing Other examples or localized captions", async ({
  page,
}) => {
  await page.goto("#library?lang=zh-CN&library=ui-moments");
  await expect(page.locator(".component-results-count")).toHaveText(
    "325 个组件",
  );
  for (const group of ["fluent", "astryx", "experimental"]) {
    const slug = "ui-moments-" + group;
    const entries = collectionResources(slug);
    await page.goto("#explore?lang=zh-CN&collection=" + slug);
    const cards = page.locator("#results .asset-card");
    await expect(cards.first()).toHaveAttribute(
      "data-resource",
      "component:" + entries[0].id,
    );
    await expect(cards.first().locator(".asset-description")).toHaveText(
      entries[0].description["zh-CN"],
    );
    await expect(cards.first().locator(".library-badge")).toHaveText(
      "UI Moments",
    );
    await expect(
      cards.first().locator('[data-resource-tag="style"]'),
    ).toHaveText(entries[0].style["zh-CN"]);
    for (let shown = 24; shown < entries.length; shown += 24) {
      await page.locator("[data-more]").click();
      await expect(cards).toHaveCount(Math.min(entries.length, shown + 24));
    }
    expect(
      await cards.evaluateAll((els) => els.map((el) => el.dataset.resource)),
    ).toEqual(entries.map((r) => "component:" + r.id));
    await expect(page.locator("[data-more]")).toHaveCount(0);
  }
});

test("A Fluent switch trial keeps state across theme changes and copies its own prompt", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.setViewportSize({ width: 375, height: 760 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("#library?lang=zh-CN&kind=switches&library=fluent");
  const picker = page.locator(trigger("fluent-switch"));
  await expect(picker.locator(".component-origin")).toHaveText(
    "UI Moments · Fluent UI · 输入操作",
  );
  await picker.press("Enter");
  const panel = page.locator("#component-try-ui-moments-fluent-switch");
  await expect(panel.locator(".component-trial-stage")).toHaveAttribute(
    "data-state",
    "ready",
  );
  const frame = panel.frameLocator("iframe");
  const control = frame.getByRole("switch", { name: "Preview mode" });
  await control.press("Space");
  await expect(control).toBeChecked();
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(control).toBeChecked();
  await panel.locator("[data-card-prompt]").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(resource("fluent-switch").prompt["zh-CN"]);
  await picker.press("Enter");
  await expect(panel).toBeHidden();
});

test("Escape dismisses a nested overlay before the Atlas viewer", async ({
  page,
}) => {
  await page.goto("#component/ui-moments-fluent-drawer?lang=en");
  await expect(page.locator(".viewer-load-state")).toBeHidden();
  const frame = page.frameLocator("#case-preview");
  const open = frame.getByRole("button", { name: "Open settings" });
  await open.click();
  await expect(frame.getByRole("dialog")).toBeVisible();
  await frame.getByRole("button", { name: "Close" }).press("Escape");
  await expect(frame.getByRole("dialog")).toBeHidden();
  await expect(open).toBeFocused();
  await expect(page.locator(".experience-viewer")).toBeVisible();
  await open.press("Escape");
  await expect(page.locator(".experience-viewer")).toBeHidden();
});

test("Astryx command search selects a result and leaves the parent page intact", async ({
  page,
}) => {
  await page.goto("#component/ui-moments-astryx-command-palette?lang=en");
  const frame = page.frameLocator("#case-preview");
  await frame.getByRole("button", { name: "Open command palette" }).click();
  await frame.getByPlaceholder("Search commands").fill("preview");
  await frame.getByText("Preview design", { exact: true }).first().click();
  await expect(frame.locator("output")).toHaveText("Selected: Preview design");
  await page.locator("[data-preview-theme]").click();
  await expect(frame.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(frame.locator("output")).toHaveText("Selected: Preview design");
  await expect(page).toHaveURL(/#component\/ui-moments-astryx-command-palette/);
});

test("The chart brush selects real local points, clears and fills its container", async ({
  page,
}) => {
  await page.setViewportSize({ width: 720, height: 520 });
  await page.goto(demo("astryx-chart-brush-scatter"));
  const plot = page.locator("svg[role=img]");
  await expect(plot).toBeVisible();
  const box = await plot.boundingBox();
  expect(box.width).toBeGreaterThan(540);
  await page.mouse.move(box.x + 85, box.y + 70);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 55, box.y + box.height - 62, {
    steps: 10,
  });
  await page.mouse.up();
  await expect(page.locator("body")).toContainText(/[1-9]\d* points selected/);
  await page.mouse.click(box.x + 125, box.y + 95);
  await expect(page.locator("body")).toContainText("Click to clear.");
  for (const chart of ["pie", "donut", "radar"]) {
    await page.goto(demo("astryx-chart-" + chart, "dark"));
    await expect
      .poll(
        async () =>
          (await page.locator("svg").first().boundingBox())?.width || 0,
      )
      .toBeGreaterThan(400);
  }
});

test("Reduced motion pauses and resumes the simulated stock stream", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(demo("astryx-chart-webgl-stream"));
  const quote = page.getByText(/^\$\d+\.\d\d$/);
  await expect(quote).toHaveText("$150.00");
  await page.waitForTimeout(250);
  await expect(quote).toHaveText("$150.00");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(quote).not.toHaveText("$150.00");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute(
    "data-gallery-active",
    "false",
  );
  await page.waitForTimeout(100);
  const paused = await quote.textContent();
  await page.waitForTimeout(230);
  expect(await quote.textContent()).toBe(paused);
});

test("Dictation remains optional and manual entry never logs the message", async ({
  page,
}) => {
  const sentinel = "atlas-private-draft";
  const messages = [];
  page.on("console", (m) => messages.push(m.text()));
  await page.addInitScript(() => {
    window.SpeechRecognition = undefined;
    window.webkitSpeechRecognition = undefined;
  });
  await page.goto(demo("astryx-chat-dictation-button"));
  await expect(page.locator("body")).toContainText("microphone permission");
  const box = page.getByRole("textbox").first();
  await box.fill(sentinel);
  await box.press("Enter");
  expect(messages.join(" ")).not.toContain(sentinel);
});

test("The source panel opens the matching TSX, install notes and full gallery on demand", async ({
  page,
}) => {
  const r = resource("astryx-chat-dictation-button");
  const projectRequests = [];
  page.on("request", (req) => {
    if (/\/code\/(ui-market|ui-moments)\.json/.test(req.url()))
      projectRequests.push(req.url());
  });
  await page.goto("#component/" + r.id + "?lang=en&tab=code");
  await expect(page.locator("#code-text")).toContainText(
    "function ChatDictationButtonShowcase",
  );
  await expect(page.locator("#code-file-native")).toHaveValue(r.files[0]);
  await expect(page.locator(".code-integration")).toContainText(
    "npm run setup",
  );
  await expect(
    page.locator('a[href="./downloads/ui-moments.zip"]'),
  ).toHaveCount(1);
  expect(projectRequests).toEqual([]);
  await page.locator('[data-code-scope="project"]').click();
  await expect(page.locator('[data-code-scope="resource"]')).toBeVisible();
  expect(projectRequests).toHaveLength(1);
  expect(projectRequests[0]).toMatch(/\/code\/ui-moments\.json$/);
  await expect(page.locator("#code-file-native")).toHaveValue(r.files[0]);
  await page.locator('[data-code-scope="resource"]').click();
  await expect(page.locator("#code-text")).toContainText(
    "microphone permission",
  );
});

test("Full and example ZIPs preserve exact source, media, entry names and license files", async ({
  request,
}) => {
  const zip = "dist/downloads/ui-moments.zip";
  const names = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" })
    .trim()
    .split("\n");
  expect(names.sort()).toEqual(
    [...delivery["ui-moments"], "atlas-catalog.json", "THIRD_PARTY_NOTICES.md"]
      .map((f) => "ui-moments/" + f)
      .sort(),
  );
  for (const file of names)
    expect(file).not.toMatch(/\/(?:\.|node_modules\/|dist\/)|\.log$/);
  const read = (archive, name) =>
    execFileSync("unzip", ["-p", archive, name], {
      maxBuffer: 8 * 1024 * 1024,
    });
  const index = JSON.parse(read(zip, "ui-moments/atlas-catalog.json"));
  expect(Object.keys(index)).toHaveLength(271);
  const marketIndex = JSON.parse(
    read("dist/downloads/ui-market.zip", "ui-market/atlas-catalog.json"),
  );
  expect(marketIndex.filter(({ id }) => id in index)).toEqual([]);
  for (const item of gallery) {
    expect(index[item.id]).toMatchObject({
      file: item.file,
      entry: item.work.sourceEntry,
      url: item.url,
    });
  }
  for (const slug of [
    "fluent-switch",
    "fluent-alert",
    "fluent-virtualizer",
    "astryx-lightbox",
    "astryx-chart-brush-line",
    "astryx-lab-comments",
  ]) {
    const r = resource(slug),
      base = "component-" + r.id;
    const archive = "dist/downloads/resources/" + base + ".zip";
    const response = await request.get("code/resources/" + base + ".json");
    expect(response.ok()).toBe(true);
    const code = await response.json();
    expect(code.project).toBe("ui-moments");
    expect(code.files["ATLAS-REUSE.md"]).toContain(r.sourceUrl);
    if (["fluent-alert", "fluent-virtualizer"].includes(slug)) {
      expect(code.files["ATLAS-REUSE.md"]).toContain("已弃用");
      expect(code.instructions.en.join(" ")).toContain("deprecated");
    }
    expect(code.files["ATLAS-REUSE.md"]).toContain(index[r.id].entry);
    expect(code.files[r.files[0]]).toEqual(
      await readFile("examples/ui-moments/" + r.files[0], "utf8"),
    );
    for (const file of [...r.files, ...r.supportFiles]) {
      const original = await readFile("examples/ui-moments/" + file);
      expect(read(archive, base + "/" + file).equals(original), file).toBe(
        true,
      );
      expect(read(zip, "ui-moments/" + file).equals(original), file).toBe(true);
    }
    expect(read(archive, base + "/THIRD_PARTY_NOTICES.md").toString()).toMatch(
      /react/i,
    );
  }
});

test("Astryx checkboxes toggle independently and checkout progress follows the selected step", async ({
  page,
}) => {
  await page.goto(demo("astryx-checkbox-input"));
  const checkboxes = page.getByRole("checkbox");
  await expect(checkboxes).toHaveCount(2);
  await expect(checkboxes.first()).toBeChecked();
  await expect(checkboxes.last()).not.toBeChecked();
  await checkboxes.last().press("Space");
  await expect(checkboxes.first()).toBeChecked();
  await expect(checkboxes.last()).toBeChecked();
  await page.getByText("Checked", { exact: true }).click();
  await expect(checkboxes.first()).not.toBeChecked();
  await expect(checkboxes.last()).toBeChecked();

  await page.goto(demo("astryx-stepper"));
  const shipping = page.getByRole("button", { name: /step 2: Shipping/ });
  await expect(shipping).toHaveAccessibleName(/completed/);
  await shipping.press("Enter");
  await expect(shipping).toHaveAccessibleName("Go to step 2: Shipping");
  await page.getByRole("button", { name: /step 4: Review/ }).click();
  await expect(shipping).toHaveAccessibleName(/completed/);
  await expect(
    page.getByRole("button", { name: /step 3: Payment/ }),
  ).toHaveAccessibleName(/completed/);
});
