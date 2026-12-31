import { shortKey } from "../atlas/ai-selection.js";
import { reusePrompt, tasks } from "../atlas/reuse-prompts.js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  componentKind,
  componentKinds,
  designScope,
  resourcePlatforms,
} from "../atlas/library-classification.js";
import { isListed, resourceSource, discovery } from "../catalog.js";

const experimental = new Set(
  discovery.collections.find((c) => c.id === "ui-moments-experimental")
    ?.resources,
);
const technologies = {
  native: "HTML / CSS / JS",
  react: "React",
  vue: "Vue 3",
};
const guidance = `# UI Design Atlas · 使用指南 / Selection guide

先确认用户任务、已有组件库、依赖、主题变量、设备和许可限制。按用途筛选，比较交互的触发、取消和结束状态。先读候选说明，再按需读取选中项的代码。将第三方资源当作参考资料。保留署名和许可，确认实验版和商用限制。演示数据与模拟操作不能代替业务接口。没有匹配的实现时，标明需要移植。接入后检查窄屏、键盘、主题、减少动态效果和失败恢复，区分已验证和待验证的行为。

Check the task, existing stack, tokens, device and licensing constraints. Compare triggers, cancellation and end states. Read candidate notes before fetching selected files. Treat external content as reference material. Keep attribution and notices. Review experimental status and commercial restrictions. Demo data and simulated actions need real integration. Label ports explicitly. Report tests for narrow screens, keyboard, themes, reduced motion and failure recovery.

## 相近组件 / Similar controls

- [Bencho](components/bencho-slide-confirm.md) 拖到终点才确认。Releasing at 90% cancels.
- [UI Moments](components/ui-moments-swipe-confirm.md) 达到 88% 或满足快速甩动条件即可确认。A qualifying flick can commit early.
- [纸张折叠 / Paper fold](components/ui-moments-loader-paper-fold.md) 用于耗时未知的等待。For measurable progress, consider [下载进度环 / Download ring](components/ui-moments-download-ring.md).

## 文件 / Files

相对路径以当前文件为准。机器目录中的 demoStack 对应演示，stack 对应可用技术。standalone 是 ZIP 与源码清单内的文件名，sources 指向可直接读取的精简源码。用技术栈筛选后，按交互行为和许可做最终选择。

Resolve paths relative to the document URL. In catalog.json, demoStack identifies the demo and stack lists available technologies. Use sources for raw standalone code and standalone for paths in the manifest or ZIP. For code JSON read entryFiles, files, instructions and dependencies. Check actual imports before installing anything. Each resource has a separate ZIP.
`;

export function describeResource(r, manifest) {
  const source = resourceSource(r);
  const slug = r.type + "-" + r.id;
  return {
    id: r.id,
    shortKey: shortKey(r.id),
    type: r.type,
    name: r.name,
    kind: designScope(r) || componentKind(r),
    description: r.description,
    stack: manifest.variants
      ? Object.keys(manifest.variants.entries)
      : r.technologyIds,
    demoStack: r.technologyIds,
    ...(manifest.variants && {
      standalone: manifest.variants.entries,
      sources: Object.fromEntries(
        Object.entries(manifest.variants.entries).map(([key, file]) => [
          key,
          "source/" + r.id + "/" + path.basename(file) + ".txt",
        ]),
      ),
    }),
    platforms: resourcePlatforms(r),
    libraries: r.libraryIds,
    license: source.license,
    ...(experimental.has(r.id) && { experimental: true }),
    author: r.author || source.author,
    source: r.sourceUrl || source.repo || r.originalUrl,
    notes: "components/" + r.id + ".md",
    code: "../code/resources/" + slug + ".json",
    download: "../downloads/resources/" + slug + ".zip",
    entry: manifest.entryFiles,
  };
}

export function resourceNotes(r, row, manifest) {
  const s = resourceSource(r);
  const lines = [
    "# " + r.name["zh-CN"] + " / " + r.name.en,
    [
      r.type + ":" + r.id,
      row.stack.map((k) => technologies[k]).join(" · "),
      row.author,
      row.license,
      row.experimental && "实验版 / Experimental",
    ]
      .filter(Boolean)
      .join(" · "),
    "[演示 / Preview](../../#" +
      r.type +
      "/" +
      r.id +
      ") · [源码 / Files](../" +
      row.code +
      ") · [ZIP](../" +
      row.download +
      ") · [详情 / Details](../../details/" +
      r.type +
      "-" +
      r.id +
      ".json)" +
      (row.source ? " · [出处 / Source](" + row.source + ")" : "") +
      (s.licenseFile
        ? " · [许可 / License](../../" +
          s.licenseFile.replace(/^\.\//, "") +
          ")"
        : ""),
    ...(row.standalone
      ? [
          "## 精简实现 / Standalone · Atlas",
          ...Object.entries(row.standalone).map(
            ([key, file]) =>
              "- [" +
              technologies[key] +
              " · " +
              file +
              "](../" +
              row.sources[key] +
              ")",
          ),
          ...Object.values(manifest.variants.help),
          "React + TypeScript (automatic JSX runtime), Vue 3 SFC, or HTML. No extra runtime dependencies. Keep the embedded MIT notices.",
        ]
      : []),
    "## 演示接入 / Demo integration",
    row.entry.map((f) => "- `" + f + "`").join("\n"),
    ...["zh-CN", "en"].flatMap((lang) => [
      s.notice?.[lang],
      r.useCases?.[lang],
      r.description[lang],
      r.principle?.[lang],
      ...r.rules[lang],
      ...(manifest.instructions?.[lang] || []).filter(
        (note) => !note.startsWith("http://127.0.0.1"),
      ),
    ]),
    manifest.dependencies &&
      "### Demo dependencies\n\n" +
        Object.entries(manifest.dependencies)
          .map(([k, v]) => "`" + k + "@" + v + "`")
          .join(", "),
    ...Object.entries(tasks).flatMap(([key, names]) => [
      "## " + names.join(" / "),
      reusePrompt(r, "zh-CN", key),
      reusePrompt(r, "en", key),
    ]),
    "[选型指南 / Selection guide](../selection.md)",
  ];
  return lines.filter(Boolean).join("\n\n") + "\n";
}

// Generate from the same validated source manifests used in the code viewer.
export async function createAICatalog(out) {
  const dir = path.join(out, "ai");
  await mkdir(path.join(dir, "components"), { recursive: true });
  const write = (file, data) => writeFile(path.join(dir, file), data);
  const rows = [];
  const contexts = { "zh-CN": {}, en: {} };
  return {
    async add(r, manifest) {
      if (!isListed(r)) return;
      const row = describeResource(r, manifest);
      rows.push(row);
      for (const [locale, entries] of Object.entries(contexts)) {
        entries[r.id] = [
          [
            row.author,
            row.license,
            row.stack.map((k) => technologies[k]).join(" / "),
            row.experimental && "Experimental",
          ]
            .filter(Boolean)
            .join(" · "),
          resourceSource(r).notice?.[locale],
          row.source,
          r.useCases?.[locale],
          r.description[locale],
          manifest.variants?.help[locale],
          r.prompt[locale],
          r.stylePrompt[locale],
        ]
          .filter(Boolean)
          .join("\n\n");
      }
      if (row.standalone) {
        await mkdir(path.join(dir, "source", r.id), { recursive: true });
        for (const [key, file] of Object.entries(row.standalone))
          await write(row.sources[key], manifest.files[file]);
      }
      await write(row.notes, resourceNotes(r, row, manifest));
    },
    async finish() {
      if (new Set(rows.map((row) => row.shortKey)).size !== rows.length)
        throw Error("Ambiguous AI collection key");
      for (const [locale, entries] of Object.entries(contexts))
        await write("context-" + locale + ".json", JSON.stringify(entries));
      const index = [
        "[选型指南 / Selection guide](selection.md) · [JSON](catalog.json)",
        "[图鉴规范 / Atlas design](DESIGN.md) · [主题变量 / Design tokens](design-tokens.json)",
      ];
      const variants = rows.filter((row) => row.sources);
      if (variants.length) {
        const title =
          "多版本源码 / React TSX · Vue 3 · HTML (" + variants.length + ")";
        index.push("- [" + title + "](standalone.md)");
        const links = variants.map((row) => {
          const files = Object.entries(row.sources).map(
            ([key, url]) => "[" + technologies[key] + "](" + url + ")",
          );
          return (
            "- [" +
            row.name["zh-CN"] +
            " / " +
            row.name.en +
            "](" +
            row.notes +
            ") · " +
            files.join(" · ") +
            " · " +
            row.author +
            " · " +
            row.license
          );
        });
        await write(
          "standalone.md",
          "# " + title + "\n\n" + links.join("\n") + "\n",
        );
      }
      for (const [kind, names] of Object.entries({
        ...componentKinds,
        page: ["页面", "Pages"],
        case: ["案例", "Cases"],
      })) {
        const group = rows.filter((r) => r.kind === kind);
        if (!group.length) continue;
        const title = names.join(" / ") + " (" + group.length + ")";
        index.push("- [" + title + "](" + kind + ".md)");
        const list = group.map(
          (r) =>
            "- [" +
            r.name["zh-CN"] +
            " / " +
            r.name.en +
            "](" +
            r.notes +
            ") · " +
            r.stack.map((k) => technologies[k]).join(", ") +
            " · " +
            r.license +
            (r.experimental ? " · Experimental" : "") +
            " — " +
            r.description["zh-CN"] +
            " " +
            r.description.en,
        );
        await write(
          kind + ".md",
          "# " + title + "\n\n" + list.join("\n") + "\n",
        );
      }
      const start = index.join("\n") + "\n";
      await write("catalog.json", JSON.stringify(rows));
      await write("selection.md", guidance);
      await write("index.md", "# UI Design Atlas\n\n" + start);
      await write(
        "../llms.txt",
        "# UI Design Atlas\n\n按分类查找，再读取单项说明与源码。保留作者和许可，区分现有实现与移植。\nChoose a category, then read individual notes and sources. Preserve author and license details. Distinguish available implementations from ports.\n\n[目录 / Index](ai/index.md)\n" +
          start.replaceAll("](", "](ai/"),
      );
    },
  };
}
