import { test, expect } from "@playwright/test";

for (const id of ["folio", "forma", "orbit", "bloom"]) {
  test(`Retired ${id} resources are absent from previews, source and downloads`, async ({ page, request }) => {
    for (const [type, key] of [["case", id], ["page", id + "-home"], ["component", id + "-button"]]) {
      await page.goto(`#${type}/${key}?lang=en`);
      await expect(page.locator(".market-empty")).toContainText("Resource not found");
      await expect(page.locator("iframe")).toHaveCount(0);
      for (const path of [`code/resources/${type}-${key}.json`, `downloads/resources/${type}-${key}.zip`,
        `assets/previews/${type}-${key}.png`]) {
        expect((await request.get(path)).status(), path).toBe(404);
      }
    }
    await page.goto(`#library?lang=en&demo=${id}-form`);
    await expect(page.locator(".component-row").first()).toBeVisible();
    await expect(page.locator(".component-row[aria-expanded=true]")).toHaveCount(0);
    await expect(page.locator(`[data-component-pick="${id}-form"]`)).toHaveCount(0);
  });
}
