import { test, expect } from "@playwright/test";

test("Reuse tasks preserve local constraints and match both copy buttons", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("#component/magicui-border-beam?lang=zh-CN&panel=details");
  const output = page.locator(".full-prompt");
  await expect(output).toContainText("流光边框");
  await page.locator(".project-options summary").click();
  await page.locator('[data-constraint="stack"]').fill("Vue 3");
  await page.locator('[data-constraint="context"]').fill("编辑器 <header>");
  await page.locator("[data-preview-setting]").fill("5");
  await page.locator("#prompt-scope").click();
  await expect(page.getByRole("option")).toHaveCount(6);
  await page.getByRole("option", { name: "框架转换" }).click();
  await expect(output).toContainText("目标技术栈 · Vue 3");
  await expect(output).toContainText("编辑器 <header>");
  await expect(output).toContainText("duration = 5");
  await expect(output).toContainText(
    "/ui-design-atlas/ai/components/magicui-border-beam.md",
  );
  const text = await output.textContent();
  await page.locator("[data-copy-prompt]").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(text);
  await page.locator("[data-toggle-details]").first().click();
  await page.evaluate(() => navigator.clipboard.writeText(""));
  await page.locator("[data-copy-resource-prompt]").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toBe(text);
  expect(page.url()).not.toContain("Vue");
  await page.goto("#component/bencho-slide-confirm?lang=en&panel=details");
  await expect(output).toContainText("Slide");
  await expect(output).not.toContainText("Vue 3");
});

test("AI notes and raw sources are reachable without JavaScript", async ({
  request,
}) => {
  const start = await request.get("llms.txt");
  expect(start.headers()["content-type"]).toContain("text/plain");
  const follow = async (response, pattern) => {
    const href = (await response.text()).match(pattern)?.[1];
    expect(href).toBeTruthy();
    const next = await request.get(new URL(href, response.url()).href);
    expect(next.ok()).toBe(true);
    return next;
  };
  const loading = await follow(start, /\]\((ai\/loading\.md)\)/);
  const notes = await follow(
    loading,
    /\]\((components\/ui-moments-loader-paper-fold\.md)\)/,
  );
  const vue = await follow(notes, /\]\(([^)]+\.vue\.txt)\)/);
  expect(await vue.text()).toContain("defineProps");
  expect(await notes.text()).toContain("框架转换");
  const design = await follow(start, /\]\((ai\/DESIGN.md)\)/);
  expect((await follow(design, /\]\((theme\.css)\)/)).ok()).toBe(true);
});

test("Filtered selections include all matches, export portable Markdown and preserve recipient storage", async ({
  page,
  browser,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("#library?lang=en&collection=standalone");
  await expect(page.locator(".component-results-count")).toContainText("21");
  const trigger = page.locator(".library-title [data-ai]");
  await trigger.click();
  const dialog = page.locator("#share-ai");
  await expect(dialog.locator("li")).toHaveCount(21);
  await dialog.locator("[data-ai-copy]").click();
  const link = await dialog.locator("input").inputValue();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toEqual(link);
  const recipient = await browser.newPage();
  await recipient.addInitScript(() =>
    localStorage.setItem("design-atlas-favorites", '["component:antd-table"]'),
  );
  await recipient.goto(link);
  await expect(recipient.locator("article")).toHaveCount(21);
  expect(
    await recipient.evaluate(() =>
      localStorage.getItem("design-atlas-favorites"),
    ),
  ).toBe('["component:antd-table"]');
  await recipient.close();
  const waiting = page.waitForEvent("download");
  await dialog.locator("[data-markdown]").click();
  const download = await waiting;
  const { readFile } = await import("node:fs/promises");
  const md = await readFile(await download.path(), "utf8");
  expect(md).toContain("ui-moments-loader-flip-tile");
  expect(md).toContain("MIT");
  expect(md).not.toContain("antd-table");
  expect(md).toContain(
    "/ui-design-atlas/ai/components/bencho-slide-confirm.md",
  );
  await dialog.locator("[data-scope=all]").click();
  await expect(dialog.locator("input")).toHaveValue(
    /\/ui-design-atlas\/llms.txt$/,
  );
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("Saved links are independent of search terms and prompt inputs never enter a shared URL", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() =>
    localStorage.setItem(
      "design-atlas-favorites",
      JSON.stringify([
        "component:antd-table",
        "component:bencho-slide-confirm",
      ]),
    ),
  );
  await page.setViewportSize({ width: 375, height: 750 });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("#favorites?lang=zh-CN&q=table");
  await page.locator("[data-ai=saved]").click();
  const dialog = page.locator("#share-ai");
  await expect(dialog.locator("li")).toHaveCount(2);
  await expect(dialog.locator("input")).toHaveValue(
    /ids=antd-table,bencho-slide-confirm$/,
  );
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await page.keyboard.press("Escape");
  await page.goto("#component/bencho-slide-confirm?lang=zh-CN&panel=details");
  await page.locator(".project-options summary").click();
  await page.locator("[data-constraint=context]").fill("项目甲");
  await page.locator(".experience-actions [data-ai]").click();
  await expect(dialog.locator("input")).toHaveValue(
    /\/ai\/components\/bencho-slide-confirm.md$/,
  );
  await dialog.locator("[data-context]").click();
  await expect
    .poll(() => page.evaluate(() => navigator.clipboard.readText()))
    .toContain("项目甲");
  const text = await page.evaluate(() => navigator.clipboard.readText());
  expect(text).toContain(
    "/ui-design-atlas/ai/source/bencho-slide-confirm/SlideConfirm.vue.txt",
  );
  expect(text).not.toContain("](../");
  await page.keyboard.press("Escape");
  await expect(page.locator("#inspector")).toBeVisible();
});

test("The library defaults to a static AI entry and empty saved lists stay empty", async ({
  page,
}) => {
  await page.goto("#library?lang=zh-CN");
  await page.locator(".library-title [data-ai]").click();
  const dialog = page.locator("#share-ai");
  await expect(dialog.locator("input")).toHaveValue(
    /\/ui-design-atlas\/llms\.txt$/,
  );
  await page.keyboard.press("Escape");
  await page.goto("#favorites?lang=en");
  await page.locator("[data-ai=saved]").click();
  await expect(dialog.getByRole("status")).toContainText(
    "No public UI resources",
  );
  await expect(dialog.locator("[data-ai-copy]")).toHaveCount(0);
  await dialog.locator("[data-scope=all]").click();
  await expect(dialog.locator("input")).toHaveValue(/llms\.txt$/);
});

test("AI link from an inline trial and long selection fallback", async ({
  page,
}) => {
  await page.goto("#library?lang=zh-CN&demo=galaxy-sky-switch");
  await page
    .locator('[data-ai=current][data-item="component:galaxy-sky-switch"]')
    .click();
  const dialog = page.locator("#share-ai");
  await expect(dialog.locator("input")).toHaveValue(/\/galaxy-sky-switch.md$/);
  await dialog.locator("[data-scope=results]").click();
  const link = await dialog.locator("input").inputValue();
  expect(link).toContain("keys=");
  expect(link.length).toBeLessThan(2048);
  const expected = await dialog.locator("li").count();
  await page.goto(link);
  await expect(page.locator("article")).toHaveCount(expected);
});
