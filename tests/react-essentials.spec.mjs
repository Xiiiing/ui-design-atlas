import { expect, test } from "@playwright/test";
import { collectionResources, libraries, searchResources } from "../catalog.js";

const items = collectionResources("react-essentials");
const added = items.filter((r) =>
  r.files[0].startsWith("src/demos/essentials/"),
);
const preview = (id, lang = "en", theme = "light") =>
  "examples/ui-market/index.html?item=" +
  id +
  "&embed=1&lang=" +
  lang +
  "&theme=" +
  theme;
const button = (page, name) => page.getByRole("button", { name, exact: true });

test("The 20-library selection reuses five demos and delivers the actual packages", async ({
  page,
  request,
}) => {
  expect(items).toHaveLength(20);
  expect(added).toHaveLength(15);
  await page.goto("#explore?lang=en&collection=react-essentials");
  await expect(page.locator(".asset-card")).toHaveCount(20);
  for (const r of added) {
    const source = libraries[r.sourceId];
    expect(searchResources(source.name)).toContain(r);
    const { dependencies, files, entryFiles } = await (
      await request.get("code/resources/component-" + r.id + ".json")
    ).json();
    const pkg = source.aliases[0];
    expect(dependencies[pkg], r.id).toBe(source.version);
    expect(files[entryFiles[0]]).toContain('"' + pkg);
    expect(files["licenses/" + r.sourceId + "-LICENSE"]).toMatch(
      /Permission is hereby granted/i,
    );
    for (const lang of ["zh-CN", "en"]) expect(r.prompt[lang]).toContain(pkg);
  }
});

test("Every new React example fits the narrow light and dark preview", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 320, height: 540 });
  for (const [lang, theme] of [
    ["zh-CN", "dark"],
    ["en", "light"],
  ]) {
    for (const r of added) {
      await page.goto(preview(r.id, lang, theme));
      await expect(page.locator(".essential"), r.id).toBeVisible();
      await expect(page.locator("html")).toHaveClass(new RegExp(theme));
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page
          .locator(".essential")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
        r.id,
      ).toBeLessThanOrEqual(1);
    }
  }
  expect(errors).toEqual([]);
});

test("Digit slots, amount limits and range selection work by keyboard", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(preview("input-otp-six-digits"));
  const code = page.getByRole("textbox");
  await code.focus();
  await page.evaluate(() => navigator.clipboard.writeText("012 345"));
  await code.press("ControlOrMeta+v");
  await expect(code).toHaveValue("012345");
  await expect(page.getByRole("status")).toContainText("All six");
  await button(page, "Start over").click();
  await expect(code).toBeFocused();
  await expect(code).toHaveValue("");
  await page.goto(preview("number-flow-seat-total"));
  await button(page, "Add seat").press("Enter");
  await expect(page.getByRole("status")).toHaveText("9");
  await expect(page.getByRole("img", { name: "$108" })).toBeVisible();
  for (let i = 0; i < 8; i++) await button(page, "Remove seat").click();
  await expect(button(page, "Remove seat")).toBeDisabled();

  await page.goto(preview("react-day-picker-review"));
  await button(page, "Clear").click();
  await expect(page.locator("output")).toContainText("Choose a start");
  await page.locator('[data-day="2026-10-12"] button').press("Enter");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(page.locator("output")).toHaveText(
    "Oct 12, 2026 – Oct 13, 2026",
  );
});

test("Both carousels update their indicators and sortable rows commit or cancel", async ({
  page,
}) => {
  await page.goto(preview("embla-carousel-palettes"));
  await button(page, "Next palette").click();
  await expect(page.locator("output")).toHaveText("Deep sea");
  await button(page, "Previous palette").click();
  await expect(page.locator("output")).toHaveText("Sunset");
  await page.goto(preview("swiper-quick-start"));
  await page.locator(".swiper-pagination-bullet").last().click();
  await expect(page.locator("output")).toHaveText("3 / 3");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("output")).toHaveText("2 / 3");
  await page.goto(preview("dnd-kit-agenda"));
  const move = button(page, "Move Opening");
  await move.focus();
  for (const end of ["Escape", "Space"]) {
    // dnd-kit attaches its document key listener after the activating keydown.
    await move.press("Space", { delay: 60 });
    await expect(move).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("status")).toContainText("Product demo");
    await page.keyboard.press(end);
    await expect(move).not.toHaveAttribute("aria-pressed", "true");
    await move.evaluate((el) =>
      Promise.allSettled(
        el.parentElement.getAnimations().map((a) => a.finished),
      ),
    );
    await expect(page.getByRole("listitem").first()).toContainText(
      end === "Escape" ? "Opening" : "Product demo",
    );
  }
});

test("The image drop target rejects text, previews a local PNG and releases it", async ({
  page,
}) => {
  await page.goto(preview("react-dropzone-cover"));
  const input = page.locator("input[type=file]");
  await input.setInputFiles({
    name: "notes.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("x"),
  });
  await expect(page.getByRole("alert")).toContainText("valid image");
  const png = await page.locator(".essential").screenshot();
  await input.setInputFiles({
    name: "cover.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(page.getByRole("img")).toHaveAttribute("src", /^blob:/);
  await button(page, "Remove image").click();
  await expect(page.getByRole("img")).toHaveCount(0);
  await input.setInputFiles({
    name: "replacement.png",
    mimeType: "image/png",
    buffer: png,
  });
  await expect(
    page.getByRole("img", { name: "replacement.png" }),
  ).toHaveJSProperty("complete", true);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("Table sorting, pagination, filter reset and empty state use local data", async ({
  page,
}) => {
  await page.goto(preview("tanstack-table-projects"));
  const rows = page.locator("tbody tr");
  await expect(rows).toHaveCount(3);
  await button(page, "Files").click();
  await expect(rows.first()).toContainText("42");
  await button(page, "Next page").click();
  await expect(page.locator("output")).toContainText("2 / 2");
  const query = page.getByRole("searchbox");
  await query.fill("atlas");
  await expect(page.locator("output")).toContainText("1 / 1");
  await expect(rows).toHaveCount(2);
  await query.fill("absent");
  await expect(rows.first()).toContainText("No matching");
  await expect(button(page, "Next page")).toBeDisabled();
});

test("Tooltip, independent disclosures, divider and multiselect are keyboard reachable", async ({
  page,
}) => {
  await page.goto(preview("floating-ui-quota"));
  await expect(button(page, "About usage")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tooltip")).toContainText("team files");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.goto(preview("headless-ui-export-help"));
  const disclosures = page.locator(".essential button");
  await disclosures.nth(1).press("Enter");
  for (const index of [0, 1])
    await expect(disclosures.nth(index)).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  await page.goto(preview("react-resizable-panels-reading"));
  const divider = page.getByRole("separator");
  const left = await divider.evaluate((node) => node.getBoundingClientRect().x);
  await divider.press("ArrowRight");
  await expect
    .poll(() => divider.evaluate((node) => node.getBoundingClientRect().x))
    .toBeGreaterThan(left);
  await page.goto(preview("react-select-topics"));
  const combo = page.getByRole("combobox");
  await combo.fill("色彩");
  await expect(page.getByRole("option")).toHaveText("Color");
  await combo.press("Enter");
  await expect(page.locator("output")).toHaveText("3 / 6");
  await combo.press("Backspace");
  await expect(page.locator("output")).toHaveText("2 / 6");
});

test("Form errors and simulated save outcomes stay local, Markdown is inert", async ({
  page,
}) => {
  await page.goto(preview("react-hook-form-invitation"));
  await button(page, "Check invitation").click();
  await expect(page.getByRole("alert")).toHaveCount(2);
  await page.getByPlaceholder("Lin", { exact: true }).fill("Lin");
  await page.getByPlaceholder("lin@example.com").fill("lin@example.com");
  await button(page, "Check invitation").click();
  await expect(page.getByRole("status")).toContainText("Nothing sent");
  await page.goto(preview("react-hot-toast-save"));
  for (const [action, outcome] of [
    ["Save draft", "Draft saved"],
    ["Simulate failure", "Save failed"],
  ]) {
    await button(page, action).click();
    await expect(page.getByRole("status")).toContainText("Saving");
    await expect(page.getByRole("status")).toContainText(outcome);
  }
  await page.goto(preview("react-markdown-preview"));
  await page
    .getByRole("textbox")
    .fill(
      "## Test\n**Local** <img src='x'/> ![x](image.png) [text](https://example.com)",
    );
  await expect(page.locator("article strong")).toHaveText("Local");
  await expect(page.locator("article img, article a")).toHaveCount(0);
});
