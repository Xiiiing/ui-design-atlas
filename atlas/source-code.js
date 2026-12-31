// @ts-check
import { element, maybe, all } from "./dom.js";
import { replaceShellHTML, setFieldValue } from "../shell/host.ts";
import { escapeHTML as esc } from "./html.js";
import { icon } from "../icons.js";
import { loadResourceDetails, createRequestCache } from "./resource-data.js";
import libraryRecords from "../content/libraries.json" with { type: "json" };
/** @type {Record<string, import("./types").Library>} */
const libraries = libraryRecords;

/** @param {Pick<import("./types").BaseDependencies,"appState"|"t"> & {external:(url:string,label:string)=>string}} dependencies */
export function createSourceCode({ appState, t, external }) {
  let codeLoadSerial = 0;

  /** @type {ReturnType<typeof createRequestCache<import("./types").SourceManifest>>} */
  const previewCache = createRequestCache();
  if (import.meta.hot)
    import.meta.hot.on("atlas:source-changed", () => {
      previewCache.clear();
      if (appState.selected && appState.tab === "code")
        void loadCode(appState.selected);
    });

  /** @param {import("./types").Resource} r */
  async function loadCode(r, scope = "resource") {
    const target = maybe("#full-code");
    if (!target) return;
    const request = ++codeLoadSerial;
    const language = appState.locale;
    const active = () =>
      request === codeLoadSerial &&
      appState.selected?.id === r.id &&
      appState.selected?.type === r.type &&
      appState.tab === "code" &&
      target.isConnected &&
      language === appState.locale;
    replaceShellHTML(
      target,
      `<p role="status">${t("正在读取源码…", "Loading source…")}</p>`,
    );
    try {
      r = await loadResourceDetails(r);
      const project =
        r.codeProject || (r.sourceId === "shadcn-admin" ? "shadcn-admin" : "ui-market");
      const url =
        scope === "project"
          ? `./code/${project}.json`
          : `./code/resources/${r.type}-${r.id}.json`;
      const manifest = await previewCache.get(url, (value) => {
        const data = /** @type {import("./types").SourceManifest} */ (value);
        if (
          !data ||
          !data.files ||
          Object.values(data.files).some((file) => typeof file !== "string")
        )
          throw Error("Invalid source manifest");
        return data;
      });
      const files = manifest.files;
      if (!active()) return;
      appState.currentFiles = files;
      const first =
        r.files?.find((f) => files[f]) ||
        manifest.entryFiles?.[0] ||
        Object.keys(files)[0];
      const options = [
        ...new Set([
          first,
          ...(r.files || []),
          ...(r.supportFiles || []),
          ...Object.keys(files),
        ]),
      ].filter((f) => f in files);
      const staticFiles = r.codeFormat === "static";
      const instructions = manifest.instructions
        ? `<details class="code-integration"${r.sourceId === "dawnui" ? " open" : ""}><summary>${manifest.install ? t("接入说明与安装命令", "Integration & installation") : t("接入说明", "Integration")}</summary>${manifest.instructions[appState.locale].map((line) => `<p>${esc(line)}</p>`).join("")}${manifest.install ? `<pre class="code-text">${esc(manifest.install)}</pre><button class="button" data-copy-install>${icon("copy")}${t("复制安装命令", "Copy install commands")}</button>` : ""}</details>`
        : `<p>${t("下载完整项目 ZIP 后运行 npm ci、npm run dev；构建使用 npm run build。", "Extract the full project ZIP, then run npm ci and npm run dev; build with npm run build.")}</p>`;
      const variants = manifest.variants;
      const swift = manifest.entryFiles?.find(file => file.endsWith(".swift"));
      const alternatives = variants
        ? Object.entries(variants.entries).map(([stack, file]) => ({
            file,
            label: stack === "react" ? "React TSX" : stack === "vue" ? "Vue 3" : "HTML",
          }))
        : swift
          ? [{ file: swift, label: "SwiftUI" }]
          : [];
      const help = variants
        ? t("精简版 · 无额外运行依赖。", "Standalone · No extra runtime dependencies. ") + variants.help[language]
        : manifest.instructions?.[language][0];
      const versions = alternatives.length ? `<div role="group" class="code-versions" aria-label="${t("源码版本", "Source versions")}">
        <button class="button" data-version="${esc(first)}" aria-pressed="true">${swift ? "React" : t("演示源码", "Demo")}</button>
        ${alternatives.map(({ file, label }) =>
          `<button class="button" data-version="${esc(file)}" aria-pressed="false">${label}</button>`).join("")}
      </div><p class="variant-help" hidden>${esc(help || "")}</p>` : "";
      const upstream = r.sourceUrl ? external(r.sourceUrl, t("原始出处", "Original source")) : "";
      replaceShellHTML(
        target,
        `<section class="detail-section"><div class="code-scope-heading"><h2>${t(scope === "project" ? "完整项目源码" : "当前资源源码", scope === "project" ? "Full project source" : "Resource source")}</h2><span>${options.length} ${t("个文件", "files")}</span></div>${versions}${instructions}<select data-shell-control id="code-file" aria-label="${t("源文件", "Source file")}">${options.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join("")}</select><div class="button-row code-actions"><button class="button primary" data-copy-code>${t("复制当前文件", "Copy file")}</button><button class="button" data-download-code>${t("下载当前文件", "Download file")}</button>${staticFiles ? `<a class="button" href="./downloads/resources/${r.type}-${r.id}.zip" download>${t("下载静态项目", "Download static project")} ZIP</a>` : `<a class="button" href="./downloads/resources/${r.type}-${r.id}.zip" download>${t("下载资源文件包", "Download resource files")} ZIP</a><a class="button" href="./downloads/${project}.zip" download>${t("下载可运行项目", "Download project")} ZIP</a><button class="button" data-code-scope="${scope === "project" ? "resource" : "project"}">${t(scope === "project" ? "返回资源源码" : "查看完整项目源码", scope === "project" ? "Back to resource source" : "View full project source")}</button>`}${upstream}</div><pre id="code-text" class="code-text">${esc(files[first])}</pre></section>`,
      );
      if (alternatives.length) {
        const buttons = all("[data-version]", target);
        const updateVersion = (/** @type {string} */ file) => {
          const standalone = alternatives.some(entry => entry.file === file);
          element(".variant-help",target).hidden = !standalone;
          element(".code-integration",target).hidden = standalone;
          buttons.forEach(button => button.setAttribute("aria-pressed",
            String(button.dataset.version === (standalone ? file : first))));
        };
        buttons.forEach(button => {
          button.onclick = () => {
            const file = button.dataset.version || first;
            setFieldValue("code-file", file);
            element("#code-text", target).textContent = files[file];
            updateVersion(file);
          };
        });
        element(".detail-section",target).addEventListener("change", event => {
          if (event.target instanceof HTMLSelectElement || event.target instanceof HTMLInputElement)
            updateVersion(event.target.value);
        });
      }
      for (const id of r.libraryIds) {
        const lib = libraries[id];
        element(".detail-section", target).insertAdjacentHTML(
          "afterbegin",
          `<p class="dependency-note">${external(lib.docs, lib.name)} <code>${esc(r.libraryVersions?.[id] || lib.version)}</code></p>`,
        );
      }
      return true;
    } catch {
      if (active())
        replaceShellHTML(
          target,
          `<p role="alert">${t("源码读取失败，请重试。", "Source could not be loaded.")}</p><button class="button" data-code-scope="${scope}">${t("重试", "Retry")}</button>`,
        );
    }
  }
  return { loadCode };
}
