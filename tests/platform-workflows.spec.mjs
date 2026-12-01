import { test, expect, devices } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import path from "node:path";
import {
  expectCanvasContained,
  expectViewerContained,
} from "./viewer-assertions.mjs";

test("Platform examples connect screens and components, and combine with technology", async ({
  page,
}, testInfo) => {
  await page.goto("#designs?lang=en");
  const choose = (id) => page.locator(`[data-platform-choice="${id}"]`).click();
  const workflow = page.locator(".scenario-workflow");

  await choose("web");
  await expect(workflow).toHaveAttribute("data-workflow", "bloom");
  await expect(workflow.locator(".workflow-screens a")).toHaveCount(3);
  await choose("desktop");
  await expect(workflow).toHaveAttribute("data-workflow", "shadcn-admin");
  await expect(workflow.locator(".workflow-components a")).toHaveCount(3);
  const taskScreen = workflow.getByRole("link", { name: "Tasks", exact: true });
  await expect(taskScreen).toHaveAttribute("href", /page=tasks/);
  await taskScreen.click();
  await expect(page).toHaveURL(/#case\/shadcn-admin.*page=tasks/);
  await expect(page.locator("#case-preview")).toHaveAttribute("title", "Tasks");
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(page).toHaveURL(/#designs.*platform=desktop/);
  await expect(taskScreen).toBeFocused();

  await choose("mobile");
  const rail = workflow.locator(".phone-rail");
  await expect(rail.getByRole("link")).toHaveCount(4);
  await expect(rail.getByRole("link").first()).toHaveAccessibleName(
    "Workspaces",
  );
  await expect(
    workflow.locator(
      ".workflow-header p, .phone-rail li span, .workflow-components",
    ),
  ).toHaveCount(0);
  await expect(rail.locator("img").first()).toHaveCSS("object-fit", "contain");
  await testInfo.attach("mobile-workflow-desktop", {
    body: await page.screenshot({ animations: "disabled" }),
    contentType: "image/png",
  });
  const previous = workflow.getByRole("button", { name: "Previous screen" });
  const next = workflow.getByRole("button", { name: "Next screen" });
  await expect(previous).toBeDisabled();
  await next.press("Enter");
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  await previous.press("Enter");
  await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBe(0);

  const box = await rail.boundingBox();
  await page.mouse.move(box.x + box.width * 0.7, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.4, box.y + 100, { steps: 10 });
  await page.mouse.up();
  await expect
    .poll(() => rail.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  await expect(page).toHaveURL(/#designs.*platform=mobile/);

  await page.locator('[data-primary-view="library"]').click();
  await expect(page).toHaveURL(/#library.*platform=mobile/);
  await page.locator("[data-component-pick=libraries-thinking-orb]").click();
  const component = page.locator(
    '.component-trial-actions [data-open="component:libraries-thinking-orb"]:not([data-viewer-tab])',
  );
  await component.click();
  await expect(page).toHaveURL(/#component\/libraries-thinking-orb/);
  await page.locator(".viewer-leading [data-close-viewer]").click();
  await expect(component).toBeFocused();
  await page.locator('[data-primary-view="designs"]').click();
  await expect(page).toHaveURL(/#designs.*platform=mobile/);
  await expect(workflow.locator(".phone-rail a")).toHaveCount(4);
  await expect(page.locator("#results")).toBeEmpty();

  await page.getByRole("button", { name: "More filters" }).click();
  await expect(
    page.locator('input[name="technology"][value="react"]'),
  ).toBeDisabled();
  await page.locator('input[name="technology"][value="native"]').check();
  await expect(page).toHaveURL(/technology=native/);
  await expect(page.locator("#results .asset-card")).toHaveCount(5);
  await expect(workflow).toHaveCount(0);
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
    const workflow = page.locator('[data-workflow="screenbench-pureai"]');
    const overview = workflow.getByRole("link", { name: "工作空间" });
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

    const rail = workflow.locator(".phone-rail");
    const box = await rail.boundingBox();
    const screen = await overview.boundingBox();
    expect(screen.width).toBeGreaterThan(190);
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
    await expect
      .poll(() => rail.evaluate((el) => el.scrollLeft))
      .toBeGreaterThan(100);
    await expect(page).toHaveURL(/#designs.*platform=mobile/);
    const conversation = workflow.getByRole("link", { name: "Agent 对话" });
    await conversation.scrollIntoViewIfNeeded();
    const scroll = await rail.evaluate((el) => el.scrollLeft);
    await conversation.tap();
    await expect(page).toHaveURL(/page=chat/);
    await page.reload();
    await page.locator(".viewer-leading [data-close-viewer]").tap();
    await expect(conversation).toBeFocused();
    await expect
      .poll(() => rail.evaluate((el) => el.scrollLeft))
      .toBeCloseTo(scroll, 0);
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
