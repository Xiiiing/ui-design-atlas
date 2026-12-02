import { test, expect, devices } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";
import {
  expectCanvasContained,
  expectViewerContained,
} from "./viewer-assertions.mjs";

test("The design exhibition updates with platform, scope and technology", async ({
  page,
}) => {
  await page.goto("#designs?lang=en");
  const choose = (id) => page.locator(`[data-platform-choice="${id}"]`).click();
  const exhibit = page.locator(".exhibit-designs");
  const open = exhibit.locator("[data-exhibit-open]");

  await choose("web");
  await expect(exhibit.locator("[data-exhibit-title]")).toHaveText("Bloom");
  await expect(exhibit.locator("[data-exhibit-option]")).toHaveCount(3);
  await choose("desktop");
  await expect(exhibit.locator("[data-exhibit-title]")).toHaveText(
    "Shadcn Admin",
  );
  await exhibit.getByRole("button", { name: "Tasks", exact: true }).click();
  await expect(open).toHaveAttribute("href", /page=tasks/);
  await open.click();
  await expect(page).toHaveURL(/#case\/shadcn-admin.*page=tasks/);
  await expect(page.locator("#case-preview")).toHaveAttribute("title", "Tasks");
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(page).toHaveURL(/#designs.*platform=desktop/);
  await expect(open).toBeFocused();

  await choose("mobile");
  await expect(exhibit.locator("[data-exhibit-title]")).toHaveText(
    "Pure AI Native",
  );
  await expect(exhibit.locator("[data-exhibit-option]")).toHaveCount(4);
  await exhibit.getByRole("button", { name: "Next screen" }).press("Enter");
  await expect(open).toHaveAttribute("href", /page=chat/);
  await page.locator('[data-primary-view="library"]').click();
  await expect(page).toHaveURL(/#library.*platform=mobile/);
  await page.locator('[data-primary-view="designs"]').click();
  await expect(page).toHaveURL(/#designs.*platform=mobile.*screen=chat/);
  await expect(open).toHaveAttribute("href", /page=chat/);

  await page.getByRole("button", { name: "More filters" }).click();
  await expect(
    page.locator('input[name="technology"][value="react"]'),
  ).toBeDisabled();
  await page.locator('input[name="technology"][value="native"]').check();
  await expect(page).toHaveURL(/technology=native/);
  await expect(exhibit.locator("[data-design-resource]")).toHaveCount(5);
  await expect(open).toHaveAttribute("href", /page=chat/);
  await page.locator("[data-gallery-choice=page]").click();
  await expect(exhibit.locator('[data-design-resource^="case:"]')).toHaveCount(
    0,
  );
  await expect(exhibit.locator("[data-design-resource]")).toHaveCount(4);
  await expect(open).toHaveAttribute("href", /#page\/screenbench-pureai/);
  await page.reload();
  await expect(page.locator('[data-platform-choice="mobile"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(
    page.locator('input[name="technology"][value="native"]'),
  ).toBeChecked();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.locator('[data-platform-choice="all"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("The ScreenBench mobile case stays in its viewer while navigating, sharing and inspecting code", async ({
  browser,
  baseURL,
}, testInfo) => {
  const context = await browser.newContext({
    ...devices["iPhone 13"],
    baseURL,
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("#designs?lang=zh-CN&platform=mobile");
    const workflow = page.locator(".exhibit-designs");
    const overview = workflow.locator("[data-exhibit-open]");
    await expect(overview).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(390);
    await testInfo.attach("mobile-workflow-phone", {
      body: await page.screenshot({ animations: "disabled" }),
      contentType: "image/png",
    });
    await overview.tap();
    const frame = page.frameLocator("#case-preview");
    await expect(
      frame.getByRole("heading", { name: "Workspaces" }),
    ).toBeVisible();
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    await expectViewerContained(page);
    await expectCanvasContained(page);
    await expect(page.locator("[data-preview-theme]")).toBeDisabled();
    const offlineOrigin = new URL(baseURL).origin;
    const outside = [];
    page.on("request", (request) => {
      if (new URL(request.url()).origin !== offlineOrigin)
        outside.push(request.url());
    });

    await frame.getByRole("link", { name: /appbench-ui/ }).tap();
    await expect(page).toHaveURL(/page=chat/);
    await expect(page.locator(".viewer-load-state")).toBeHidden();
    await frame.getByRole("button", { name: /Thinking/ }).tap();
    await expect(
      frame.getByRole("button", { name: /Reading tokens/ }),
    ).toBeVisible();
    await frame.getByRole("textbox", { name: "消息" }).fill("验证移动端交互");
    await frame.getByRole("button", { name: "发送演示消息" }).tap();
    await expect(frame.locator("#demo-messages")).toContainText(
      "验证移动端交互",
    );

    await frame.getByRole("link", { name: "变更审核" }).tap();
    await expect(page).toHaveURL(/page=review/);
    await frame.getByRole("button", { name: "要求修改" }).tap();
    await expect(frame.getByRole("status")).toHaveText("已在演示中请求修改。");
    const shared = await context.newPage();
    await shared.goto(page.url());
    await expect(
      shared
        .frameLocator("#case-preview")
        .getByRole("button", { name: "要求修改" }),
    ).toBeVisible();
    await shared.close();

    await frame.getByRole("link", { name: "订阅页" }).tap();
    await expect(page).toHaveURL(/page=upgrade/);
    await frame.getByRole("button", { name: "订阅 Pro 会员" }).tap();
    await expect(frame.getByRole("status")).toHaveText(
      "已在演示中选中 Pro 方案。",
    );
    await page.getByRole("tab", { name: "代码", exact: true }).tap();
    await expect(page.locator("#code-text")).toContainText(
      "ScreenBench Pure AI Native",
    );
    await page.getByText("接入说明", { exact: true }).tap();
    await expect(page.locator(".code-integration")).toContainText("tokens.css");
    await page.locator(".viewer-leading [data-close-viewer]").tap();
    await expect(page).toHaveURL(/#designs.*platform=mobile/);
    await expect(overview).toBeFocused();

    const stage = workflow.locator("[data-exhibit-stage]");
    const box = await stage.boundingBox();
    const screen = await stage
      .locator("[data-active] .exhibit-device")
      .boundingBox();
    expect(screen.width).toBeGreaterThan(110);
    expect(screen.x + screen.width).toBeLessThan(box.x + box.width);
    const client = await context.newCDPSession(page);
    const x = Math.round(box.x + box.width - 28);
    const y = Math.round(box.y + 105);
    await client.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let step = 1; step <= 12; step++) {
      await client.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x - step * 20, y }],
      });
    }
    await client.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
    await expect(page).toHaveURL(/#designs.*platform=mobile.*screen=chat/);
    await expect(overview).toHaveAttribute("href", /page=chat/);
    await overview.press("Enter");
    await expect(page).toHaveURL(/#case\/screenbench-pureai.*page=chat/);
    await page.reload();
    await page.locator(".viewer-leading [data-close-viewer]").tap();
    await expect(overview).toBeFocused();
    await expect(workflow.locator("[data-exhibit-screen-name]")).toHaveText(
      "Agent 对话",
    );
    expect(outside).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("The full case source package opens from disk and includes all four screens and its license", async ({
  page,
  request,
}, testInfo) => {
  const slug = "case-screenbench-pureai";
  const response = await request.get(`downloads/resources/${slug}.zip`);
  expect(response.ok()).toBe(true);
  const location = testInfo.outputPath("screenbench");
  const { mkdir, readFile, writeFile } = await import("node:fs/promises");
  await mkdir(location, { recursive: true });
  const zip = path.join(location, "source.zip");
  await writeFile(zip, await response.body());
  execFileSync("unzip", ["-q", zip, "-d", location]);
  const root = path.join(location, slug);
  expect(
    await readFile(path.join(root, "licenses/screenbench-LICENSE"), "utf8"),
  ).toContain("MIT License");
  await page.goto(
    pathToFileURL(
      path.join(root, "public/screenbench/pureai/workspaces/index.html"),
    ).href,
  );
  await expect(page.getByRole("heading", { name: "Workspaces" })).toBeVisible();
  await page.getByRole("link", { name: "Agent 对话" }).click();
  await expect(page.getByRole("button", { name: /Thinking/ })).toBeVisible();
  await page.getByRole("link", { name: "变更审核" }).click();
  await page.getByRole("button", { name: "合并到 main" }).click();
  await expect(page.getByRole("status")).toContainText("演示中确认合并");
  await page.getByRole("link", { name: "订阅页" }).click();
  await expect(
    page.getByRole("button", { name: "订阅 Pro 会员" }),
  ).toBeVisible();
});
