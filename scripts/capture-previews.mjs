import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import {
  responsiveCovers,
  coverThumbnail,
  coverWidths,
} from "../preview-covers.js";
import { resources, resourcePreview } from "../catalog.js";
import { resourcePresentation } from "../presentation.js";
import { wallRows } from "../atlas/wall-items.js";
import { captureMoment } from "./capture-ui-moments.mjs";
const wallItems = new Set(wallRows.flat().map((slug) => "galaxy-" + slug));
const port = 4188;
const server = spawn(process.execPath, ["scripts/serve.mjs", "--dist"], {
  env: { ...process.env, PORT: String(port) },
  stdio: "ignore",
});
const browser = await chromium.launch();
const failures = [];
const essentialDemo = (r) => r.files?.[0]?.startsWith("src/demos/essentials/");
const referenceDemo = (r) =>
  r.files?.[0]?.startsWith("src/demos/ui-references/");
// Use the live control's own open state and a viewport suited to the example.
// The viewer and its authored viewport stay unchanged.
const galleryCovers = {
  "react-glass-drag-tabbar": { width: 400, height: 300, lift: ".scenic-tabs [data-tab-bar-item='1']", settle: 550 },
  "react-glass-drag-segments": { width: 400, height: 300, pressedRadio: "跑步" },
  "react-glass-drag-lens": { width: 400, height: 300 },
  "react-glass-drag-color": { width: 400, height: 300, lift: "[role=slider]", point: [.78, .65] },
  "react-glass-drag-merge": { width: 400, height: 300, settle: 1100 },
  "react-glass-drag-sky": { width: 400, height: 300, pressedRadio: "日落" },
  "react-glass-drag-weather": { width: 400, height: 300, lift: ".ld-forecast > .lg-tabs > button:nth-of-type(2)" },
  "react-glass-drag-switch": { width: 400, height: 300, lift: ".lg-switch", point: [.68, .5] },
  "react-glass-drag-wave": { width: 400, height: 300, lift: "glass-slider", point: [.63, .5] },
  "react-glass-drag-size": { width: 400, height: 300, lift: "[role=slider]" },
  "react-glass-drag-sheet": { width: 400, height: 300, button: "列车时刻" },
  "react-glass-ios-rings": { width: 400, height: 300, settle: 2200 },
  "react-glass-ios-context": { width: 400, height: 300, button: "旅行清单" },
  "react-glass-ios-menu": { width: 400, height: 300, button: "排序" },
  "react-glass-ios-download": { width: 400, height: 300, button: "获取", settle: 1750 },
  "react-glass-ios-swipe": { width: 400, height: 300, gesture: ".lg-listrow", path: [[.8, .5], [.54, .5]] },
  "react-glass-ios-ink": {
    width: 400, height: 300, gesture: ".lg-signature__canvas",
    path: [[.18, .61], [.35, .29], [.55, .6], [.48, .49], [.63, .24], [.83, .61], [.18, .61]],
  },
  "react-glass-onlymoein": { width: 400, height: 300, pressedRadio: "周", settle: 500 },
  "react-glass-liquent": { width: 400, height: 300, pressedRadio: "周", settle: 500 },
  "react-glass-bitoflab": { width: 400, height: 300, pressedRadio: "周", settle: 500 },
  "ios27-segments": { width: 400, height: 300, pressedTab: "周", settle: 420 },
  "ios27-alert": { width: 420, height: 315, button: "删除草稿" },
  "ios27-sheet": { width: 420, height: 330, button: "最新优先" },
  "dnd-kit-agenda": { width: 520, height: 424 },
  "react-markdown-preview": { width: 520, height: 460 },
  "tanstack-table-projects": { width: 520, height: 448 },
  "react-day-picker-review": { width: 540, height: 534 },
  "react-hot-toast-save": { width: 508, height: 406, button: "保存草稿", settle: 1350 },
  "react-select-topics": { width: 520, height: 360 },
  "floating-ui-quota": { width: 520, height: 360, button: "查看用量说明", focus: true },
  "antd-form": { width: 420, height: 344 },
  "fluent-toast": { width: 496, height: 400, button: "显示通知" },
  "fluent-toolbar": { width: 408, height: 334, button: "更多操作" },
  "magicui-animated-list": { width: 392, height: 310, settle: 3500 },
  "shadcn-admin-filter-toolbar": { width: 374, height: 288, button: "优先级" },
  "shadcn-admin-sidebar": { width: 438, height: 388, button: "切换侧栏" },
  "watermelon-frequency-selector": {
    width: 440,
    height: 460,
    button: "重复频率",
  },
  "ui-moments-radial-menu": {
    width: 360,
    height: 270,
    selector: ".radial-main",
  },
  "ui-moments-bloom-toggle": { width: 320, height: 240, selector: ".bloom" },
  "ui-moments-pull-cord": { width: 320, height: 240, selector: ".lamp-bead" },
  "ui-moments-like-burst": { width: 320, height: 240, selector: ".like", settle: 210 },
  "ui-moments-ripple-pad": {
    width: 320,
    height: 240,
    selector: ".ripples",
    hold: 800,
    settle: 390,
  },
};
const referenceCoverActions = {
  "radix-file-menu": "文件选项",
  "sonner-toast-stack": "发送三条通知",
  "vaul-sort-sheet": "更改排序",
};
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      ready = (await fetch(`http://127.0.0.1:${port}/`)).ok;
    } catch {}
    if (ready) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  if (!ready) throw Error("Preview server did not start");
  await mkdir("assets/previews", { recursive: true });
  const posters = { light: new Map(), dark: new Map() };
  const wallOnly = process.argv[2] === "--wall";
  const jobs = resources.filter(
    (r) =>
      !process.argv[2] ||
      (wallOnly && wallItems.has(r.id)) ||
      (process.argv[2] === "--essentials" && essentialDemo(r)) ||
      (process.argv[2] === "--gallery" &&
        (Object.hasOwn(galleryCovers, r.id) || r.sourceId === "ui-moments")) ||
      (process.argv[2] === "--canvas"
        ? resourcePresentation(r).mode === "canvas"
        : process.argv[2] === "--controls"
          ? r.type === "component" &&
            r.category === "buttons" &&
            r.preview.width < 900
          : process.argv[2] === "--new"
            ? Boolean(r.preview.url)
            : process.argv[2] === "--ui-references"
              ? referenceDemo(r)
              : r.id.includes(process.argv[2])),
  );
  let index = 0;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      const page = await browser.newPage();
      while (index < jobs.length) {
        const r = jobs[index++];
        try {
          if (r.codeProject === "ui-moments") {
            for (const theme of ["light", "dark"])
              await captureMoment(page, r, "http://127.0.0.1:" + port + "/", theme);
            console.log("Captured " + r.id);
            continue;
          }
          const framing = resourcePresentation(r);
          const loader = r.id.startsWith("ui-moments-loader-");
          const cover = loader ? {width: 320, height: 240, settle: 0} : galleryCovers[r.id];
          const pressed = cover?.pressedTab || cover?.pressedRadio;
          const action = cover?.button || referenceCoverActions[r.id];
          const { width, height } =
            cover || (essentialDemo(r)
              ? { width: 520, height: 382 }
              : referenceDemo(r)
                ? { width: 640, height: 426 }
                : framing);
          for (const theme of ["light", "dark"]) {
            await page.setViewportSize({ width, height });
            await page.emulateMedia({ colorScheme: theme });
            const url = new URL(
              resourcePreview(r, "zh-CN", theme),
              `http://127.0.0.1:${port}/`,
            );
            const admin = r.sourceId === "shadcn-admin";
            if (wallItems.has(r.id)) {
              await page.setViewportSize({ width: 380, height: 244 });
              const wallURL = new URL(url);
              wallURL.searchParams.set("wall", "1");
              wallURL.searchParams.set("thumb", "1");
              wallURL.searchParams.set("lang", "en");
              await page.goto(wallURL.href);
              await page.evaluate(() => {
                for (const anim of document.getAnimations()) {
                  anim.pause();
                  anim.currentTime = 720;
                }
              });
              posters[theme].set(r.id, (await page.screenshot()).toString("base64"));
              if (wallOnly) continue;
              await page.setViewportSize({ width, height });
            }
            // The thumbnail scale transform would confine full-bleed skies to the controls.
            const liveScene = r.id.startsWith("react-glass-");
            url.searchParams.set((action || pressed || liveScene) && !admin ? "embed" : "thumb", "1");
            await page.goto(url.href, {
              waitUntil: "networkidle",
              timeout: 20000,
            });
            await page.evaluate(() => document.fonts.ready);
            // Match the same legible part of the cycle in both palettes.
            if (loader) await page.evaluate(() => {
              for (const animation of document.getAnimations()) {
                animation.pause();
                animation.currentTime = animation.effect.getTiming().duration * 0.4;
              }
            });
            if (r.id === "ui-moments-code-shake")
              await page.locator(".code input").first().pressSequentially("246");
            // The standalone pause button is interactive only in a live trial.
            if (r.sourceId === "ui-moments")
              await page.addStyleTag({
                content: "#root > footer:has(#pause) { display: none; }",
              });
            if (cover?.gesture) {
              const box = await page.locator(cover.gesture).boundingBox();
              if (!box) throw Error(`No gesture target for ${r.id}`);
              try {
                for (const [index, [x, y]] of cover.path.entries()) {
                  await page.mouse.move(box.x + x * box.width, box.y + y * box.height, { steps: 8 });
                  if (index === 0) await page.mouse.down();
                }
              } finally {
                await page.mouse.up();
              }
            } else if (pressed || cover?.lift) {
              const target = cover.lift
                ? page.locator(cover.lift)
                : page.getByRole(cover.pressedRadio ? "radio" : "tab", { name: pressed, exact: true });
              if (cover.point) {
                const box = await target.boundingBox();
                if (!box) throw Error(`No lens target for ${r.id}`);
                await page.mouse.move(box.x + box.width * cover.point[0], box.y + box.height * cover.point[1]);
              } else await target.hover();
              await page.mouse.down();
            } else if (action || cover?.selector) {
              // Admin's standalone thumbnail hides its outer site controls
              // and starts inert. Enable interaction in this capture only.
              if (admin)
                await page.evaluate(() => {
                  document.body.inert = false;
                });
              const target = action
                ? page.getByRole("button", { name: action, exact: true })
                : page.locator(cover.selector);
              if (cover?.focus) await target.focus();
              else await target.click({ delay: cover?.hold });
              await page.mouse.move(0, 0);
            }
            await page.waitForTimeout(
              cover?.settle ?? (cover ? 620 : r.motion ? 1100 : 200),
            );
            // Screenshot-only chrome removal: live demos keep all native scrolling.
            await page.addStyleTag({
              content:
                "* { scrollbar-width: none !important; } *::-webkit-scrollbar { display: none !important; }",
            });
            const png = r.cover
              .replace("./", "")
              .replace(/\.png$/, theme === "dark" ? "-dark.png" : ".png");
            const image = await page.screenshot({
              path: png,
              animations: "allow",
            }).finally(async () => {
              if (pressed || cover?.lift) await page.mouse.up();
            });
            if (responsiveCovers.has(r.cover)) {
              for (const width of coverWidths) {
                const webp = await page.evaluate(
                  async ({ data, width }) => {
                    const image = new Image();
                    image.src = "data:image/png;base64," + data;
                    await image.decode();
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = Math.round(
                      (image.height * width) / image.width,
                    );
                    canvas
                      .getContext("2d")
                      .drawImage(image, 0, 0, canvas.width, canvas.height);
                    return canvas.toDataURL("image/webp", 0.87).split(",")[1];
                  },
                  { data: image.toString("base64"), width },
                );
                await writeFile(
                  coverThumbnail(png, width),
                  Buffer.from(webp, "base64"),
                );
              }
            }
            console.log(`Captured ${r.type}:${r.id}/${theme}`);
          }
        } catch (e) {
          failures.push(`${r.id}: ${e.message}`);
        }
      }
      await page.close();
    }),
  );
  // A single sheet keeps the first visit independent of the number of cards.
  for (const [theme, tiles] of Object.entries(posters)) {
    if (tiles.size !== wallItems.size) continue;
    const page = await browser.newPage();
    const sheet = await page.evaluate(async (rows) => {
      const canvas = document.createElement("canvas");
      canvas.width = rows[0].length * 380;
      canvas.height = rows.length * 244;
      for (const [y, row] of rows.entries()) {
        for (const [x, data] of row.entries()) {
          const image = new Image();
          image.src = "data:image/png;base64," + data;
          await image.decode();
          canvas.getContext("2d").drawImage(image, x * 380, y * 244);
        }
      }
      return canvas.toDataURL("image/webp", 0.91).split(",")[1];
    }, wallRows.map((row) => row.map((slug) => tiles.get("galaxy-" + slug))));
    await mkdir("assets/home", { recursive: true });
    const filename = theme === "dark" ? "galaxy.webp" : "galaxy-light.webp";
    await writeFile("assets/home/" + filename, Buffer.from(sheet, "base64"));
  }
} finally {
  await browser.close();
  server.kill();
}
if (failures.length) throw Error(failures.join("\n"));
