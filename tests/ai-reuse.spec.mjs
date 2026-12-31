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
