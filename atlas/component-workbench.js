// @ts-check
import { resourcePreview } from "../catalog.js";
import { embeddedPreviewURL } from "../presentation.js";
import { icon } from "../icons.js";
import { escapeHTML as esc } from "./html.js";
import {
  componentPurpose,
  componentPurposes,
} from "./library-classification.js";
import { coverURL, key } from "./resource-views.js";
import { reconcileResults } from "./results.js";
import { element, maybe, all } from "./dom.js";
import { createMotionPreviews, hasMotionPreview } from "./component-motion.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {import("./types").BaseDependencies & {saveButton:(resource:Resource)=>string}} Dependencies */

const examples = [
  "antd-form",
  "beui-expandable-tabs",
  "antd-table",
  "bencho-context-meter",
  "magicui-border-beam",
  "magicui-meteors",
  "magicui-word-rotate",
  "bencho-slide-confirm",
  "atlas-pattern-cta",
  "atlas-pattern-footer",
  "shadcn-admin-trend-chart",
  "orbit-card",
  "libraries-thinking-orb",
  "effect-atlas-pixel-wipe-button",
  "atlas-pattern-gradient",
  "ui-moments-gooey-tab-bar",
];
const rank = new Map(examples.map((id, index) => [id, index]));
/** @type {Set<string>} */
const trials = new Set();
const expanded = new Set();
/** @type {WeakMap<HTMLIFrameElement, {ready:()=>void;failed:()=>void}>} */
const frames = new WeakMap();
const spotlightExamples = [
  "atlas-pattern-cta",
  "atlas-pattern-footer",
  "atlas-pattern-gradient",
];
const spotlightTrials = new Set();
const motionPreviews = createMotionPreviews();
/** @type {Set<string>} */
const pausedPreviews = new Set();

export const stopMotionPreviews = () => motionPreviews.stop();

/** @param {import("./types").Translate} t */
export function mountSearchSuggestions(t) {
  const suggestions = maybe(".library-search-suggestions");
  const search = maybe('#filters input[name="q"]');
  if (!suggestions || suggestions.childElementCount ||
      !(search instanceof HTMLInputElement)) return;
  const queries = [
    t("表单校验", "Validated form"),
    t("数据表格", "Data table"),
    t("选项卡", "Tabs"),
    t("动效", "Motion"),
  ];
  suggestions.innerHTML = queries.map((query) =>
    `<button type="button" value="${esc(query)}">${esc(query)}</button>`
  ).join("");
  suggestions.addEventListener("click", (event) => {
    if (!(event.target instanceof HTMLButtonElement)) return;
    search.value = event.target.value;
    search.focus({ preventScroll: true });
    search.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

/** @param {HTMLElement} root @param {Dependencies} deps @param {Resource[]} items */
export function renderSpotlight(root, deps, items) {
  const featured = spotlightExamples.flatMap((id) => {
    const item = items.find((resource) => resource.id === id);
    return item ? [item] : [];
  });
  root.hidden = featured.length === 0;
  if (root.hidden) {
    root.replaceChildren();
    return;
  }
  if (root.firstElementChild) return;
  const { l, t } = deps;
  root.innerHTML = `<section class="library-spotlight" aria-labelledby="library-spotlight-title">
    <h2 id="library-spotlight-title">${t("精选试用", "Try featured components")}</h2>
    <ul>${featured.map((item) => `<li class="library-sample">
      <button type="button" class="component-row" data-library-try="${item.id}" aria-controls="library-sample-${item.id}" aria-expanded="false">
        <span class="component-cover">${exampleCover(item)}</span>
        <span class="component-caption"><span class="component-name">${esc(l(item.name))}</span></span>
        <span class="component-try-label" data-try-open>${t("试用", "Try")}${icon("arrow-down")}</span>
        <span class="component-try-label" data-try-close>${t("收起", "Close")}${icon("x")}</span>
      </button>
      <div class="library-sample-panel" id="library-sample-${item.id}" hidden></div>
    </li>`).join("")}</ul>
  </section>`;
  for (const item of featured) {
    const trigger = element(`button[data-library-try="${item.id}"]`, root);
    const panel = element(`#library-sample-${item.id}`, root);
    const sync = () => {
      const active = spotlightTrials.has(item.id);
      panel.hidden = !active;
      trigger.setAttribute("aria-expanded", String(active));
      if (active)
        mountTrial(panel, deps, item, `library-sample-${item.id}`);
      else panel.replaceChildren();
    };
    trigger.addEventListener("click", () => {
      if (!spotlightTrials.delete(item.id)) spotlightTrials.add(item.id);
      sync();
    });
    sync();
  }
}

/** @param {Resource[]} items */
export function orderExamples(items) {
  return [...items].sort(
    (a, b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size),
  );
}

/** @param {string} purpose */
function toggleCategory(purpose) {
  if (expanded.has(purpose)) expanded.delete(purpose);
  else expanded.add(purpose);
}

/** @param {HTMLElement} button @param {(url?:boolean)=>void} update */
export function activate(button, update) {
  const category = button.dataset.componentMore;
  const id = category || button.dataset.componentPick;
  if (!id) return;
  const selector = `[data-component-${category ? "more" : "pick"}="${CSS.escape(id)}"]`;
  const trigger = maybe(selector);
  if (!trigger) return;
  if (category) toggleCategory(category);
  else {
    const field = element("#filters input[name=demo]");
    if (!(field instanceof HTMLInputElement)) return;
    if (!trials.delete(id)) trials.add(id);
    field.value = [...trials].at(-1) || "";
  }
  update(!category);
  maybe(selector)?.focus({ preventScroll: true });
}

/** @param {Resource} resource */
function exampleCover(resource) {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const url = coverURL(resource.cover, theme);
  return `<img data-cover="${esc(resource.cover)}" src="${esc(url)}" alt="" loading="lazy" decoding="async" width="${resource.preview.width}" height="${resource.preview.height}">`;
}

/** @param {HTMLElement} results @param {Dependencies} dependencies @param {Resource[]} items @param {{purpose:string;searching:boolean;overview:boolean;platform:string;demo:string;more:string}} options */
export function renderGallery(
  results,
  dependencies,
  items,
  { purpose, searching, overview, platform, demo, more },
) {
  const { l, t } = dependencies;
  const linked = demo && items.find((item) => item.id === demo);
  const focusLinked = !results.dataset.componentGallery && !history.state?.browse;
  results.dataset.componentGallery = "true";
  if (linked) trials.add(linked.id);
  /** @type {[string,string,Resource[]][]} */
  const groups = searching
    ? [["search", t("搜索结果", "Search results"), items]]
    : Object.entries(componentPurposes)
        .filter(([id]) => !purpose || purpose === id)
        .map(([id, label]) => [
          id,
          t(...label),
          items.filter((item) => componentPurpose(item) === id),
        ]);

  /** @type {Map<string, Resource>} */
  const rendered = new Map();
  const html = groups
    .filter(([, , group]) => group.length)
    .map(([id, title, group]) => {
      const canExpand = overview && group.length > 3;
      const isExpanded = expanded.has(id);
      const shown =
        canExpand && !isExpanded
          ? group.filter((item, index) => index < 3 || trials.has(item.id))
          : group;
      return `<section class="resource-group component-group" data-type="components-${id}" aria-labelledby="component-group-${id}">
        <header class="component-group-header"><h2 id="component-group-${id}">${title}</h2>
          ${
            canExpand
              ? `<button class="component-group-more" type="button" data-component-more="${id}" aria-controls="component-rows-${id}" aria-expanded="${isExpanded}">
            ${isExpanded ? t("收起", "Show fewer") : t("查看全部", "See all")} <span>${group.length}</span>
          </button>`
              : ""
          }</header>
        <ul id="component-rows-${id}" class="comparison-grid component-rows">${shown
          .map((item) => {
            rendered.set(item.id, item);
            return `<li class="asset-card" data-resource="${key(item)}">
            <button class="component-row" type="button" data-component-pick="${item.id}" aria-expanded="false" aria-controls="component-try-${item.id}">
              <span class="component-cover">${exampleCover(item)}</span>
              <span class="component-caption">
                <span class="component-name">${esc(l(item.name))}</span>
                <span class="component-description">${esc(l(item.description))}</span>
              </span>
              <span class="component-try-label" data-try-open>${t("试用", "Try")}${icon("arrow-down")}</span>
              <span class="component-try-label" data-try-close>${t("收起", "Close")}${icon("x")}</span>
            </button>
            ${hasMotionPreview(item.id) ? `<div class="component-motion-preview" inert aria-hidden="true" hidden></div>
              <button type="button" class="component-motion-toggle icon-button" hidden></button>` : ""}
            <div class="component-trial" id="component-try-${item.id}" hidden></div>
          </li>`;
          })
          .join("")}</ul>
      </section>`;
    })
    .join("");
  reconcileResults(results, html + (overview ? "" : more));

  /** @type {Parameters<typeof motionPreviews.observe>[0]} */
  const previews = [];
  for (const row of all(".component-rows > li", results)) {
    const trigger = element("[data-component-pick]", row);
    const resource = rendered.get(trigger.dataset.componentPick || "");
    if (!resource) continue;
    const panel = element(".component-trial", row);
    const open = trials.has(resource.id);
    const motionPanel = maybe(".component-motion-preview", row);
    const toggle = row.querySelector("button.component-motion-toggle");
    if (motionPanel && toggle instanceof HTMLButtonElement) {
      if (open) {
        motionPanel.replaceChildren();
        motionPanel.hidden = true;
      }
      const show = (/** @type {boolean} */ playing) => {
        const paused = pausedPreviews.has(resource.id);
        motionPanel.hidden = !playing;
        if (playing && !motionPanel.firstElementChild)
          mountTrial(motionPanel, dependencies, resource, undefined, true);
        if (!playing && motionPanel.firstElementChild)
          motionPanel.replaceChildren();
        toggle.hidden = open || (!playing && !paused);
        const label = paused
          ? t("播放动效预览", "Play motion preview")
          : t("暂停动效预览", "Pause motion preview");
        if (toggle.getAttribute("aria-label") !== label) {
          toggle.setAttribute("aria-label", label);
          toggle.title = label;
          toggle.innerHTML = paused ? icon("play") : '<span class="motion-pause" aria-hidden="true"></span>';
        }
      };
      toggle.onclick = () => {
        if (!pausedPreviews.delete(resource.id)) pausedPreviews.add(resource.id);
        motionPreviews.refresh();
      };
      previews.push({
        cover: element(".component-cover", row),
        enabled: () => !open && !pausedPreviews.has(resource.id),
        show,
      });
    }
    trigger.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    if (open) {
      if (!panel.firstElementChild) mountTrial(panel, dependencies, resource);
      const context = element("[data-trial-context]", panel);
      context.hidden = !platform;
      context.setAttribute(
        "href",
        dependencies.href("designs", "", { platform }),
      );
      if (focusLinked && linked && resource.id === linked.id) {
        row.scrollIntoView({ block: "nearest" });
        trigger.focus({ preventScroll: true });
      }
    } else panel.replaceChildren();
  }
  motionPreviews.observe(previews);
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

const trialFrames = ":is(.component-trial, .library-sample-panel, .component-motion-preview) iframe";
window.addEventListener("atlas:shell-theme", () => {
  for (const frame of document.querySelectorAll(trialFrames))
    if (frame instanceof HTMLIFrameElement) sendTheme(frame);
});

window.addEventListener("message", (event) => {
  if (
    event.origin !== location.origin ||
    !["atlas:inline-ready", "atlas:inline-error"].includes(event.data?.type)
  )
    return;
  const iframe = Array.from(document.querySelectorAll(trialFrames)).find(
    (candidate) => candidate instanceof HTMLIFrameElement &&
      candidate.contentWindow === event.source &&
      candidate.dataset.resource === event.data.resourceId,
  );
  if (!(iframe instanceof HTMLIFrameElement)) return;
  const frame = frames.get(iframe);
  if (event.data.type === "atlas:inline-ready") frame?.ready();
  else frame?.failed();
});

/** @param {HTMLElement} panel @param {Dependencies} dependencies @param {Resource} resource @param {string} [origin] @param {boolean} [automatic] */
function mountTrial(panel, { appState, l, href, t, saveButton }, resource, origin, automatic = false) {
  const name = esc(l(resource.name));
  const url = new URL(
    embeddedPreviewURL(
      resourcePreview(
        resource,
        appState.locale,
        document.documentElement.dataset.theme,
      ),
    ),
    location.href,
  );
  if (automatic) url.searchParams.set("motion-preview", "1");
  const waitsForDemo = url.searchParams.has("item");
  const tools = automatic ? "" : `<div class="component-trial-tools">
    <div class="component-trial-actions">
      <a class="button" data-open="${key(resource)}"${origin ? ` data-workflow-link="${origin}-preview"` : ""} href="${href(resource.type, resource.id)}">${t("打开大画布", "Open full preview")}${icon("arrow-up-right")}</a>
      <a class="button" data-open="${key(resource)}" data-viewer-tab="code"${origin ? ` data-workflow-link="${origin}-code"` : ""} href="${href(resource.type, resource.id, { tab: "code" })}">${t("查看源码", "View source")}</a>
      ${saveButton(resource)}
      <a class="text-link" data-trial-context hidden>${t("同场景案例", "Designs for this platform")}</a>
    </div></div>`;
  panel.innerHTML = `${tools}<div class="component-trial-stage" data-state="loading">
      <div class="component-trial-status"><p role="status">${t("正在加载演示…", "Loading demo…")}</p>
        <button type="button" class="button" hidden>${t("重试", "Retry")}</button>
      </div>
      <iframe title="${name}" data-resource="${resource.id}" ${automatic ? 'tabindex="-1"' : 'allow="clipboard-write"'}></iframe>
    </div>`;
  const stage = element(".component-trial-stage", panel);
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
    frame.src = url.href;
  };
  retry.addEventListener("click", start);
  start();
}
