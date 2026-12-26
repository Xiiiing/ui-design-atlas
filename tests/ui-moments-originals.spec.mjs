import { expect, test } from "@playwright/test";
import { collectionResources } from "../catalog.js";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { transform } from "esbuild";

const url = (slug, locale = "en") =>
  "examples/ui-market/ui-moments/" +
  slug +
  "/index.html?inline=1&lang=" +
  locale;
const switchTheme = (page, theme, locale) =>
  page.evaluate(
    ({ theme, locale }) =>
      window.postMessage(
        { type: "atlas:preview-config", theme, locale },
        location.origin,
      ),
    { theme, locale },
  );

test("Hold can be cancelled, the lamp toggles, hue snaps and refresh settles", async ({
  page,
}) => {
  await page.goto(url("hold-confirm"));
  const hold = page.locator(".hold");
  await hold.press("Space");
  await expect(page.locator("#hold-status")).toHaveText(
    "Keep holding to delete",
  );
  await expect(hold).not.toHaveAttribute("data-done", "");
  await hold.press("Enter", { delay: 1230 });
  await expect(hold).toHaveAttribute("data-done", "");
  await expect(hold).not.toHaveAttribute("data-done", "");
  await page.goto(url("pull-cord"));
  const lamp = page.getByRole("switch");
  await lamp.press("Enter");
  await expect(lamp).toHaveAttribute("aria-checked", "true");
  await lamp.click();
  await expect(lamp).toHaveAttribute("aria-checked", "false");
  await page.goto(url("hue-orbit", "zh-CN"));
  const hue = page.getByRole("slider");
  await hue.press("ArrowUp");
  await expect(hue).toHaveAttribute("aria-valuetext", "色相 300°");
  await page.goto(url("pull-refresh", "zh-CN"));
  await page.locator(".pull").press("Space");
  await expect(page.locator("#pull-status")).toHaveText("正在刷新");
  await expect(page.locator("#pull-status")).toHaveText("已更新");
  await expect(page.locator(".pull-list [data-new]")).toHaveCount(1);
});

test("Step boundaries, breathing pause, size labels and plan selection", async ({
  page,
}) => {
  await page.goto(url("step-track"));
  const next = page.getByRole("button", { name: "Next step" });
  await next.click();
  await next.click();
  await expect(page.getByRole("progressbar")).toHaveAttribute(
    "aria-valuetext",
    "Step 4 of 4",
  );
  await expect(next).toBeDisabled();
  await page.goto(url("breath-orb"));
  await page.getByRole("button", { name: "Pause breathing" }).click();
  await expect(page.locator(".orb .core")).toHaveCSS(
    "animation-play-state",
    "paused",
  );
  await page.getByRole("button", { name: "Resume breathing" }).click();
  await expect(page.locator(".orb .core")).toHaveCSS(
    "animation-play-state",
    "running",
  );
  await page.goto(url("notch-slider"));
  await page.getByRole("slider").press("End");
  await expect(page.getByRole("slider")).toHaveAttribute(
    "aria-valuetext",
    "XL",
  );
  await page.goto(url("plan-picker"));
  const pro = page.getByRole("radio", { name: /Pro/ });
  await expect(pro).toBeChecked();
  await pro.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /Team/ })).toBeChecked();
});

test("Local password feedback and user-entered chips survive a locale change", async ({
  page,
}) => {
  await page.goto(url("strength-meter", "zh-CN"));
  const field = page.locator(".secret-field input");
  await field.fill("x");
  await expect(page.locator(".secret-note")).toContainText("长度不足");
  await field.fill("Demo1234");
  await expect(page.locator(".secret-meter [data-on]")).toHaveCount(4);
  await page.getByRole("button", { name: "显示密码" }).click();
  await expect(field).toHaveAttribute("type", "text");
  await page.goto(url("chip-input", "zh-CN"));
  const input = page.getByPlaceholder("按回车添加");
  await input.fill("Delete");
  await input.press("Enter");
  await expect(page.locator(".chip").last()).toHaveText("Delete×");
  await input.fill("Delete");
  await input.dispatchEvent("keydown", { key: "，" });
  await expect(input).toHaveValue("");
  await expect(page.locator(".chip")).toHaveCount(3);
  await switchTheme(page, "dark", "en");
  await expect(
    page.getByRole("button", { name: "Remove Delete" }),
  ).toBeVisible();
  await page.getByPlaceholder("Press Enter").press("Backspace");
  await expect(page.locator(".chip")).toHaveCount(2);
});

test("Copy reports denial and recovery, like can be undone and OTP recovers from errors", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText(text) {
          if (!window.copied) {
            window.copied = "denied";
            throw Error("Denied");
          }
          window.copied = text;
        },
      },
    });
  });
  await page.goto(url("copy-morph", "zh-CN"));
  const copy = page.locator(".copy");
  await copy.click();
  await expect(page.getByText("复制失败，请重试。")).toBeVisible();
  await expect(copy).not.toHaveAttribute("data-done", "");
  await copy.click();
  await expect(copy).toHaveAttribute("data-done", "");
  expect(await page.evaluate(() => window.copied)).toBe(
    "https://guanmo-ai.github.io/ui-moments/gallery/originals/actions.html#copy-morph",
  );
  await page.goto(url("like-burst"));
  const like = page.locator(".like");
  await like.click();
  await expect(page.locator(".like-count")).toHaveText("129");
  await like.press("Space");
  await expect(page.locator(".like-count")).toHaveText("128");
  await page.goto(url("code-shake", "zh-CN"));
  const first = page.getByLabel("第 1 位数字");
  await first.pressSequentially("1111");
  await expect(page.locator("#code-hint")).toHaveText("验证码错误，请重试");
  await expect(first).toBeFocused();
  await first.evaluate((node) => {
    const clipboardData = new DataTransfer();
    clipboardData.setData("text", "24-68");
    node.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true }),
    );
  });
  await expect(page.locator("#code-hint")).toHaveText("验证成功");
  await expect(first).toHaveValue("");
});

test("Every loader has running CSS, a reusable React component and a reduced-motion state", async ({
  page,
  request,
}) => {
  const loaders = collectionResources("ui-moments-loaders");
  expect(loaders).toHaveLength(18);
  expect(collectionResources("ui-moments-controls")).toHaveLength(36);
  await page.setViewportSize({ width: 320, height: 320 });
  for (const item of loaders) {
    const code = await (
      await request.get("code/resources/component-" + item.id + ".json")
    ).json();
    const jsx = code.files[item.files[1]];
    expect(jsx).toContain("export default function LoadingIndicator");
    await transform(jsx, { loader: "jsx", jsx: "automatic" });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(url(item.id.replace("ui-moments-", "")));
    await expect(page.getByRole("status", { name: "Loading" })).toBeVisible();
    const states = () =>
      page.evaluate(() => document.getAnimations().map((a) => a.playState));
    await expect.poll(states, item.id).toContain("running");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(states, item.id).not.toContain("running");
  }
});

test("Loader settings, theme defaults, pause and reset work in the extracted offline ZIP", async ({
  page,
  request,
}) => {
  const folder = await mkdtemp(path.join(tmpdir(), "atlas-loading-"));
  const slug = "component-ui-moments-loader-tide-ring";
  try {
    const response = await request.get("downloads/resources/" + slug + ".zip");
    const zip = path.join(folder, "loader.zip");
    await writeFile(zip, await response.body());
    execFileSync("unzip", ["-q", zip, "-d", folder]);
    const file = pathToFileURL(
      path.join(folder, slug, "public/ui-moments/loader-tide-ring/index.html"),
    );
    await page.route(/^https?:/, (route) => route.abort());
    await page.goto(file.href + "?theme=dark&lang=zh-CN");
    await expect(page.locator("#color")).toHaveValue("#bcc4ff");
    await page.getByLabel("尺寸").press("End");
    await page.getByLabel("周期").press("Home");
    await page.getByLabel("颜色").fill("#123456");
    const ring = page.locator(".um-tide-ring");
    await expect(ring).toHaveCSS("width", "160px");
    await expect(ring).toHaveCSS("color", "rgb(18, 52, 86)");
    await expect(page.locator("output").last()).toHaveText("0.2 s");
    await page.getByRole("button", { name: "暂停动效" }).click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.getAnimations().every((a) => a.playState === "paused"),
        ),
      )
      .toBe(true);
    await page.getByRole("button", { name: "重置" }).click();
    await expect(page.locator("#color")).toHaveValue("#bcc4ff");
    await expect(ring).toHaveCSS("width", "72px");
    await page.getByRole("button", { name: "继续动效" }).click();
    await expect
      .poll(() =>
        page.evaluate(() =>
          document.getAnimations().some((a) => a.playState === "running"),
        ),
      )
      .toBe(true);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
