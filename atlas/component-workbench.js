// @ts-check
import { resourcePreview } from "../catalog.js";
import { embeddedPreviewURL } from "../presentation.js";
import { coverSrcset, responsiveCovers } from "../preview-covers.js";
import { icon } from "../icons.js";
import { escapeHTML as esc } from "./html.js";
import {
  componentPurpose,
  componentPurposes,
} from "./library-classification.js";
import { coverURL, key } from "./resource-views.js";
import { element, maybe, all } from "./dom.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {import("./types").BaseDependencies & {saveButton:(resource:Resource)=>string}} Dependencies */

const examples = [
  "bencho-context-meter",
  "shadcn-admin-trend-chart",
  "beui-expandable-tabs",
  "antd-table",
  "antd-form",
  "magicui-border-beam",
];
const displayOrder = [
  ...examples,
  "bencho-slide-confirm",
  "orbit-card",
  "libraries-thinking-orb",
  "effect-atlas-pixel-wipe-button",
  "ui-moments-gooey-tab-bar",
];
/** @type {WeakMap<HTMLIFrameElement, {ready:()=>void;failed:()=>void}>} */
const frames = new WeakMap();

/** @param {Resource[]} resources @param {string} pick @param {boolean} searching */
export function chooseExample(resources, pick, searching) {
  return (
    resources.find((resource) => resource.id === pick) ||
    (!searching &&
      examples
        .map((id) => resources.find((resource) => resource.id === id))
        .find(Boolean)) ||
    resources[0]
  );
}

/** @param {Resource[]} items */
export function orderExamples(items) {
  const rank = new Map(displayOrder.map((id, index) => [id, index]));
  return [...items].sort(
    (a, b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size),
  );
}

/** @param {Resource} resource @param {string} sizes */
function exampleCover(resource, sizes) {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const url = coverURL(resource.cover, theme);
  const webp = responsiveCovers.has(resource.cover);
  return `<picture>${webp ? `<source type="image/webp" srcset="${esc(coverSrcset(url))}" sizes="${sizes}">` : ""}<img data-cover="${esc(resource.cover)}" src="${esc(url)}" alt="" loading="lazy" decoding="async" width="${resource.preview.width}" height="${resource.preview.height}"></picture>`;
}

/** @param {Dependencies} dependencies @param {Resource[]} items @param {Resource} selected @param {{grouped:boolean;searching:boolean;overview:boolean;platform:string}} options */
export function componentGallery(
  { l, t, href },
  items,
  selected,
  { grouped, searching, overview, platform },
) {
  const groups = grouped
    ? Object.entries(componentPurposes).map(([purpose, label]) => ({
        purpose,
        title: t(...label),
        entries: items.filter((item) => componentPurpose(item) === purpose),
      }))
    : [{ purpose: "", title: "", entries: items }];
  const title = searching
    ? t("搜索结果", "Search results")
    : t("浏览组件", "Browse components");
  return `<div class="component-gallery${overview ? " is-overview" : ""}"><h2 id="directory-title" tabindex="-1">${title}</h2>
    ${groups
      .filter(({ entries }) => entries.length)
      .map(({ purpose, title, entries }) => {
        const showAll = overview && entries.length > 3;
        const shown = showAll ? entries.slice(0, 3) : entries;
        if (showAll && entries.includes(selected) && !shown.includes(selected))
          shown[2] = selected;
        const purposeURL = href("library", "", {
          purpose,
          ...(platform !== "all" ? { platform } : {}),
        });
        return `<section class="component-group${title ? "" : " ungrouped"}">
      ${title ? `<header><h3>${title}</h3>${showAll ? `<a class="text-link" href="${purposeURL}" aria-label="${t("查看全部", "See all ")}${title}">${t("查看全部", "See all")}${icon("arrow-right")}</a>` : ""}</header>` : ""}
      <ul class="component-previews">${shown
        .map(
          (
            item,
          ) => `<li class="asset-card" data-resource="${key(item)}" ${item.preview.width >= 900 ? "data-wide" : ""}>
        <button type="button" data-component-pick="${item.id}" aria-controls="component-workbench" aria-current="${item.id === selected.id}">
          <span class="component-cover">${exampleCover(item, "(max-width: 680px) 48vw, 420px")}</span>
          <span class="component-caption">${esc(l(item.name))}${icon("arrow-up-right")}</span>
        </button></li>`,
        )
        .join("")}</ul>
    </section>`;
      })
      .join("")}</div>`;
}

/** @param {HTMLIFrameElement} frame */
function sendTheme(frame) {
  frame.contentWindow?.postMessage(
    {
      type: "atlas:preview-config",
      resourceId: frame.dataset.resource,
      locale: document.documentElement.lang,
      theme:
        document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    },
    location.origin,
  );
}

window.addEventListener("atlas:shell-theme", () => {
  const frame = maybe(".workbench-stage iframe");
  if (frame instanceof HTMLIFrameElement) sendTheme(frame);
});

window.addEventListener("message", (event) => {
  if (event.origin !== location.origin) return;
  const frame = maybe(".workbench-stage iframe");
  if (
    !(frame instanceof HTMLIFrameElement) ||
    frame.contentWindow !== event.source ||
    frame.dataset.resource !== event.data?.resourceId
  )
    return;
  if (event.data.type === "atlas:inline-ready") frames.get(frame)?.ready();
  if (event.data.type === "atlas:inline-error") frames.get(frame)?.failed();
});

/** @param {HTMLElement} panel @param {Dependencies} dependencies @param {Resource} resource @param {string} platform */
export function showExample(
  panel,
  { appState, l, href, t, saveButton },
  resource,
  platform,
) {
  if (panel.dataset.example === resource.id) {
    const context = element("a[data-workbench-context]", panel);
    context.hidden = !platform;
    context.setAttribute("href", href("designs", "", { platform }));
    return;
  }
  panel.dataset.example = resource.id;
  panel.dataset.resource = key(resource);
  const name = esc(l(resource.name));
  const url = embeddedPreviewURL(
    resourcePreview(
      resource,
      appState.locale,
      document.documentElement.dataset.theme,
    ),
  );
  const waitsForDemo = new URL(url, location.href).searchParams.has("item");
  panel.innerHTML = `<header class="workbench-header">
    <h2 id="component-demo-title" tabindex="-1">${name}</h2>
    <p>${esc(l(resource.description))}</p>
    <button type="button" class="workbench-index-link">${t("浏览组件", "Browse components")}${icon("arrow-down")}</button>
    </header>
    <div class="workbench-stage" data-state="loading">
      ${exampleCover(resource, "(max-width: 767px) 95vw, 860px")}
      <div class="workbench-loading"><p role="status">${t("正在加载演示…", "Loading demo…")}</p>
        <button type="button" class="button" hidden>${t("重试", "Retry")}</button>
      </div>
      <iframe title="${name}" data-resource="${resource.id}" allow="clipboard-write"></iframe>
    </div>
    <div class="workbench-actions">
      <div class="workbench-controls">
        <a class="button primary" data-open="${key(resource)}" href="${href(resource.type, resource.id)}">${t("打开大画布", "Open full preview")}${icon("arrow-up-right")}</a>
        <a class="button" data-open="${key(resource)}" data-viewer-tab="code" href="${href(resource.type, resource.id, { tab: "code" })}">${t("查看源码", "View source")}</a>
        ${saveButton(resource)}
      </div>
      <a class="text-link" data-workbench-context ${platform ? "" : "hidden"} href="${href("designs", "", { platform })}">${t("同场景案例", "Designs for this platform")}</a>
    </div>`;
  element(".workbench-index-link", panel).addEventListener("click", () => {
    const heading = maybe("#directory-title");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start" });
  });

  const stage = element(".workbench-stage", panel);
  const frame = stage.querySelector("iframe");
  if (!frame) return;
  const status = element("[role=status]", stage);
  const retry = element("button", stage);
  /** @type {ReturnType<typeof setTimeout>|undefined} */
  let timeout;
  const failed = () => {
    clearTimeout(timeout);
    stage.dataset.state = "error";
    retry.hidden = false;
    status.textContent = t("演示未能加载", "Demo unavailable");
  };
  const ready = () => {
    clearTimeout(timeout);
    stage.dataset.state = "ready";
    sendTheme(frame);
  };
  frames.set(frame, { ready, failed });
  frame.addEventListener("load", () => {
    const preview = frame.contentDocument;
    if (preview?.URL === "about:blank") return;
    if (!preview?.querySelector("#root, #preview-root")) failed();
    else if (!waitsForDemo) ready();
  });
  frame.addEventListener("error", failed);
  const start = () => {
    stage.dataset.state = "loading";
    retry.hidden = true;
    status.textContent = t("正在加载演示…", "Loading demo…");
    timeout = setTimeout(failed, 15000);
    frame.src = url;
  };
  retry.addEventListener("click", start);
  start();
}

/** @param {HTMLElement} results @param {string} id */
export function markExample(results, id) {
  for (const button of all("[data-component-pick]", results))
    button.setAttribute(
      "aria-current",
      String(button.dataset.componentPick === id),
    );
}
