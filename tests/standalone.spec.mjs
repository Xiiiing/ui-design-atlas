import { test, expect } from "@playwright/test";
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import ts from "typescript";
import { build } from "esbuild";
import { parse, compileScript } from "vue/compiler-sfc";
import { collectionResources } from "../catalog.js";

const items = collectionResources("standalone");
const read = (file) => readFile("dist/" + file, "utf8");

async function compile(file, source) {
  const react = file.endsWith(".tsx");
  let content = source;
  if (!react) {
    const { descriptor, errors } = parse(source, { filename: file });
    expect(errors).toEqual([]);
    content =
      compileScript(descriptor, {
        id: "variant",
        inlineTemplate: true,
        genDefaultAs: "Component",
      }).content +
      "\ndocument.head.appendChild(document.createElement('style')).textContent=" +
      JSON.stringify(descriptor.styles[0].content) +
      ";";
  } else {
    content += "\nconst Component = " + path.basename(file, ".tsx") + ";";
  }
  const props = file.includes("SkySwitch")
    ? react
      ? "{checked:false,onChange:v=>window.change=v}"
      : '{"onUpdate:modelValue":v=>window.change=v}'
    : file.includes("SlideConfirm")
      ? "{onConfirm:()=>window.count++}"
      : '{size:40,speed:3,color:"#334455",label:"Test"}';
  const render = react
    ? 'import {createRoot} from "react-dom/client"; createRoot(document.querySelector("main")).render(<Component {...' +
      props +
      "}/>);"
    : 'import {createApp} from "vue"; createApp(Component,' +
      props +
      ').mount("main");';
  const { outputFiles } = await build({
    stdin: {
      contents: content + "\n" + render,
      loader: react ? "tsx" : "js",
      resolveDir: process.cwd(),
    },
    jsx: "automatic",
    bundle: true,
    write: false,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  return outputFiles[0].text;
}

test("All listed standalone sources, downloads and AI references agree and React files type-check", async ({}, info) => {
  const rows = JSON.parse(await read("ai/catalog.json")).filter(
    (r) => r.standalone,
  );
  expect(rows.map((r) => r.id).sort()).toEqual(items.map((r) => r.id).sort());
  const paths = [];
  const index = await read("ai/standalone.md");
  expect(await read("llms.txt")).toContain("](ai/standalone.md)");
  for (const r of rows) {
    const manifest = JSON.parse(await read("ai/" + r.code));
    const md = await read("ai/" + r.notes);
    if (r.id.startsWith("ui-moments-loader-")) {
      expect(r.entry[0]).toMatch(/index\.html$/);
      expect(r.entry[1]).toMatch(/LoadingIndicator\.jsx$/);
      expect(manifest.files[r.entry[1]]).toContain("function LoadingIndicator");
    }
    for (const [key, file] of Object.entries(r.standalone)) {
      const source = manifest.files[file];
      expect(source).toContain("MIT License");
      const raw = "source/" + r.id + "/" + path.basename(file) + ".txt";
      expect(r.sources[key]).toBe(raw);
      expect(index).toContain("](" + raw + ")");
      expect(md).toContain("../" + raw);
      expect(await read("ai/" + raw)).toEqual(source);
      const archive = path.resolve("dist/ai", r.download);
      expect(
        execFileSync(
          "unzip",
          ["-p", archive, r.type + "-" + r.id + "/" + file],
          { encoding: "utf8" },
        ),
      ).toEqual(source);
      if (file.endsWith(".tsx")) {
        paths.push(info.outputPath(r.id + ".tsx"));
        await writeFile(paths.at(-1), source);
      }
    }
  }
  const program = ts.createProgram(paths, {
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    noEmit: true,
    skipLibCheck: true,
  });
  expect(
    ts
      .getPreEmitDiagnostics(program)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n")),
  ).toEqual([]);
});

for (const stack of ["react", "vue", "native"])
  test(
    stack +
      " standalone files mount without Atlas, honor motion settings and handle input",
    async ({ page }) => {
      test.setTimeout(90000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width: 320, height: 540 });
      for (const r of items) {
        await page.goto("about:blank");
        await page.emulateMedia({ reducedMotion: "no-preference" });
        const m = JSON.parse(
          await read("code/resources/component-" + r.id + ".json"),
        );
        const file = m.variants.entries[stack],
          source = m.files[file];
        await page.evaluate(() => {
          window.count = 0;
        });
        if (stack === "native") {
          await page.setContent(source);
          await page.evaluate(() => {
            document.addEventListener("atlas-confirm", () => window.count++);
            document.addEventListener(
              "change",
              (event) => (window.change = event.target.checked),
            );
          });
        } else {
          await page.setContent(
            "<!doctype html><main style='position:relative;height:200px'></main>",
          );
          await page.addScriptTag({ content: await compile(file, source) });
        }
        if (file.includes("LoadingIndicator")) {
          const status = page.getByRole("status");
          await expect(status).toHaveAccessibleName(
            stack === "native" ? "Loading" : "Test",
          );
          const indicator = status.locator("[class^=um-]").first();
          if (stack !== "native")
            await expect(indicator).toHaveCSS(
              "width",
              r.id.endsWith("rising-words")
                ? "60px"
                : r.id.endsWith("draft-card")
                  ? "64px"
                  : "40px",
            );
          await expect
            .poll(
              () =>
                indicator.evaluate(
                  (el) => el.getAnimations({ subtree: true }).length,
                ),
              { message: r.id },
            )
            .toBeGreaterThan(0);
          await page.emulateMedia({ reducedMotion: "reduce" });
          await expect
            .poll(() =>
              indicator.evaluate((el) =>
                el
                  .getAnimations({ subtree: true })
                  .every((a) => a.playState === "paused"),
              ),
            )
            .toBe(true);
        } else if (file.includes("SlideConfirm")) {
          const btn = page.getByRole("button");
          await expect(btn).toBeVisible();
          const box = await btn.boundingBox();
          for (const fraction of [0.9, 1.03]) {
            await page.mouse.move(box.x + 26, box.y + 24);
            await page.mouse.down();
            await page.mouse.move(
              box.x + 26 + fraction * (box.width - 56),
              box.y + 24,
              { steps: 8 },
            );
            await page.mouse.up();
            expect(await page.evaluate(() => window.count)).toEqual(
              fraction >= 1 ? 1 : 0,
            );
          }
          await expect(btn).not.toHaveAttribute("data-done", "true");
          await btn.press("Enter");
          expect(await page.evaluate(() => window.count)).toBe(2);
        } else if (file.includes("SkySwitch")) {
          const control = page.getByRole("switch");
          await control.press("Space");
          await expect
            .poll(() => page.evaluate(() => window.change))
            .toBe(true);
          expect(await page.locator("svg").count()).toBe(1);
        } else {
          const beam = page.locator(".atlas-beam");
          await expect(beam).toHaveCSS("pointer-events", "none");
          await expect
            .poll(() =>
              beam.evaluate(
                (el) => getComputedStyle(el, "::before").animationName,
              ),
            )
            .toBe("atlas-beam-orbit");
          await page.emulateMedia({ reducedMotion: "reduce" });
          await expect
            .poll(() =>
              beam.evaluate(
                (el) => getComputedStyle(el, "::before").animationName,
              ),
            )
            .toBe("none");
        }
        expect(errors, r.id).toEqual([]);
      }
    },
  );

test("Version buttons switch the file being copied and downloaded", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("#component/ui-moments-loader-paper-fold?lang=en&tab=code");
  for (const [label, ext] of [
    ["Vue 3", ".vue"],
    ["HTML", ".html"],
    ["React TSX", ".tsx"],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    await expect(page.locator(".variant-help")).toBeVisible();
    await page.locator("[data-copy-code]").click();
    const src = await read(
      "ai/source/ui-moments-loader-paper-fold/LoadingIndicator" + ext + ".txt",
    );
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toEqual(src);
    const downloading = page.waitForEvent("download");
    await page.locator("[data-download-code]").click();
    expect((await downloading).suggestedFilename()).toBe(
      "LoadingIndicator" + ext,
    );
  }
  await page.getByRole("button", { name: "Demo", exact: true }).click();
  await expect(page.locator(".code-integration")).toBeVisible();
});
