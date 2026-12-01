// @ts-check
import { resourcePreview } from "../catalog.js";
import { embeddedPreviewURL } from "../presentation.js";
import { icon } from "../icons.js";
import { escapeHTML as esc } from "./html.js";
import {
  componentPurpose,
  componentPurposes,
} from "./library-classification.js";
import { key } from "./resource-views.js";
import { element, maybe, all } from "./dom.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {import("./types").BaseDependencies & {saveButton:(resource:Resource)=>string}} Dependencies */

const examples = [
  "antd-table",
  "antd-form",
  "beui-expandable-tabs",
  "shadcn-admin-task-table",
  "bencho-context-meter",
  "magicui-border-beam",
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

/** @param {Dependencies} dependencies @param {Resource[]} items @param {Resource} selected @param {boolean} grouped */
export function componentDirectory({ l, t }, items, selected, grouped) {
  /** @type {Map<string, Resource[]>} */
  const groups = new Map();
  for (const item of items) {
    const purpose = grouped ? componentPurpose(item) : "";
    const group = groups.get(purpose);
    if (group) group.push(item);
    else groups.set(purpose, [item]);
  }
  return `<div class="component-directory"><h2 id="directory-title" tabindex="-1">${t("组件目录", "Component index")}</h2>
    ${[...groups]
      .map(
        ([
          purpose,
          group,
        ]) => `<section class="resource-group directory-group" data-type="directory-${purpose}">
      ${purpose ? `<h3>${t(...componentPurposes[purpose])}</h3>` : ""}
      <ul class="comparison-grid directory-list">${group
        .map(
          (item) =>
            `<li class="asset-card" data-resource="${key(item)}"><button type="button" data-component-pick="${item.id}" aria-controls="component-workbench" aria-current="${item.id === selected.id}"><span>${esc(l(item.name))}</span>${icon("chevron-right")}</button></li>`,
        )
        .join("")}</ul>
    </section>`,
      )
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
  panel.innerHTML = `<header class="workbench-header"><div>
    <h2 tabindex="-1">${name}</h2><p>${esc(l(resource.description))}</p>
    </div>${saveButton(resource)}</header>
    <button type="button" class="button workbench-index-link">${t("浏览目录", "Browse index")}${icon("arrow-down")}</button>
    <div class="workbench-stage" data-state="loading">
      <div class="workbench-loading"><p role="status">${t("正在加载演示…", "Loading demo…")}</p>
        <button type="button" class="button" hidden>${t("重试", "Retry")}</button>
      </div>
      <iframe title="${name}" data-resource="${resource.id}" allow="clipboard-write"></iframe>
    </div>
    <div class="workbench-actions">
      <a class="button primary" data-open="${key(resource)}" href="${href(resource.type, resource.id)}">${t("打开大画布", "Open full preview")}${icon("arrow-up-right")}</a>
      <a class="button" data-open="${key(resource)}" data-viewer-tab="code" href="${href(resource.type, resource.id, { tab: "code" })}">${t("查看源码", "View source")}</a>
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
