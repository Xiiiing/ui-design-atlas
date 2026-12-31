// @ts-check
import { isListed, resourcePreview, resourceSource } from "../catalog.js";
import { dawnPreviewReady, directPreviewURL, embeddedPreviewURL, inlinePreviewURL } from "../presentation.js";
import { icon } from "../icons.js";
import { escapeHTML as esc } from "./html.js";
import {
  componentPurpose,
  componentPurposes,
  featuredComponents,
  directExamples,
  eagerCoverCount,
} from "./library-classification.js";
import { key, observeCovers } from "./resource-views.js";
import { cardCoverURL } from "../preview-covers.js";
import { reconcileResults } from "./results.js";
import { element, maybe, all } from "./dom.js";
import { createMotionPreviews, hasMotionPreview } from "./component-motion.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {import("./types").BaseDependencies & {saveButton:(resource:Resource,showLabel?:boolean)=>string}} Dependencies */

const rank = new Map(featuredComponents.map((id, index) => [id, index]));
/** @type {Set<string>} */
const trials = new Set();
/** @type {WeakMap<HTMLIFrameElement, {ready:()=>void;failed:()=>void}>} */
const frames = new WeakMap();
const motionPreviews = createMotionPreviews();
/** @type {IntersectionObserver | undefined} */
let covers;
/** @type {WeakMap<Element, () => void>} */
const deferred = new WeakMap();
const directObserver = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting || !target.isConnected) continue;
    directObserver.unobserve(target);
    deferred.get(target)?.();
    deferred.delete(target);
  }
}, { rootMargin: "100px" });
/** @type {Set<string>} */
const pausedPreviews = new Set();

export function stopMotionPreviews() {
  covers?.disconnect();
  directObserver.disconnect();
  motionPreviews.stop();
}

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
    "DawnUI",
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

// Only explicit trials in this tab count. Freeze the order while the user
// interacts with a card, so opening a preview never moves it under the pointer.
/** @type {Map<string, {last:number, count:number}>} */
const usage = new Map();
let sequence = 0;
let order = "featured";
let snapshot = new Map(usage);
/** @param {string} id */
function recordTrial(id) {
  usage.set(id, { last: ++sequence, count: (usage.get(id)?.count ?? 0) + 1 });
}

/** @param {Resource[]} items @param {Set<string>} favorites */
export function orderExamples(items, favorites) {
  /** @param {Resource} item */
  function score(item) {
    if (order === "saved") return Number(favorites.has(key(item)));
    if (order === "recent") return snapshot.get(item.id)?.last ?? 0;
    if (order === "frequent") return snapshot.get(item.id)?.count ?? 0;
    return 0;
  }
  return [...items].sort(
    (a, b) => score(b) - score(a) ||
      (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size),
  );
}

/** @param {HTMLElement} button @param {(url?:boolean)=>void} update */
export function activate(button, update) {
  const id = button.dataset.componentPick;
  if (!id) return;
  /** @param {string} resourceId */
  const triggerFor = (resourceId) =>
    maybe(`#results [data-component-pick="${CSS.escape(resourceId)}"]`);
  const field = element("#filters input[name=demo]");
  if (!(field instanceof HTMLInputElement)) return;
  if (!trials.delete(id)) {
    trials.add(id);
    recordTrial(id);
  }
  // Returning to another list must not revive a shared or filtered-out trial.
  field.value = [...trials].reverse().find(triggerFor) || "";
  update(true);
  const target = triggerFor(id) || maybe("#results .component-row, #results .market-empty h2");
  target?.focus({ preventScroll: true });
}

/** @param {Resource} resource @param {number} index */
function exampleCover(resource, index) {
  const theme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  const src = index < eagerCoverCount
    ? `src="${esc(cardCoverURL(resource.cover, theme, resource.coverVersion))}" fetchpriority="high"`
    : 'data-deferred fetchpriority="low"';
  return `<img data-cover="${esc(resource.cover)}" data-cover-version="${resource.coverVersion || ""}" ${src} alt="" decoding="async" width="${resource.preview.width}" height="${resource.preview.height}">`;
}

/** @param {HTMLElement} results @param {Dependencies} dependencies @param {Resource[]} items @param {{purpose:string;searching:boolean;platform:string;demo:string;total:number;more:string;updateResults:()=>void}} options */
export function renderGallery(
  results,
  dependencies,
  items,
  { purpose, searching, platform, demo, total, more, updateResults },
) {
  const { l, t, href } = dependencies;
  const linked = demo && items.find((item) => item.id === demo);
  const focusLinked = !results.dataset.componentGallery && !history.state?.browse;
  results.dataset.componentGallery = "true";
  if (linked) {
    trials.add(linked.id);
    if (focusLinked) recordTrial(linked.id);
  }
  const category = Object.entries(componentPurposes).find(([id]) => id === purpose)?.[1];
  const title = !total && linked ? t("分享的组件", "Shared component")
    : searching ? t("搜索结果", "Search results")
    : category ? t(...category) : t("全部组件", "All components");
  const rendered = new Map(items.map((item) => [item.id, item]));
  const html = `<section class="resource-group component-group" aria-labelledby="component-results-title">
        <header class="component-group-header">
          <h2 id="component-results-title">${title}</h2>
          ${total ? `<span class="component-results-count">${t(`${total} 个组件`, `${total} components`)}</span>` : ""}
          ${!searching && total > 1 ? `<span class="component-order"><select id="component-order" data-shell-control aria-label="${t("组件排序", "Sort components")}">
            <option value="featured">${t("精选优先", "Featured")}</option>
            <option value="recent">${t("最近试用", "Recent trials")}</option>
            <option value="frequent">${t("常用优先", "Most tried")}</option>
            <option value="saved">${t("收藏优先", "Saved first")}</option>
          </select></span>` : ""}
        </header>
        <ul class="comparison-grid component-rows" role="list">${items
          .map((item, index) => {
            const integrated = item.sourceId === "ui-moments" && item.libraryIds.length > 1;
            const source = resourceSource(item).name;
            const origin = integrated ? source + " · " + l(item.style) : source;
            const direct = directExamples.has(item.id);
            const meta = [origin, item.sourceId === "dawnui"
              ? t("仅限非商业使用", "Noncommercial")
              : t(...componentPurposes[componentPurpose(item)])];
            if (!isListed(item)) meta.unshift(t("旧链接", "Shared"));
            return `<li class="asset-card" data-poster="${item.id}" data-resource="${key(item)}">
            <button class="component-row" type="button" data-component-pick="${item.id}" aria-expanded="false" aria-controls="component-try-${item.id}">
              <span class="component-cover">${exampleCover(item, index)}</span>
              <span class="component-caption">
                <span class="component-name">${esc(l(item.name))}</span>
                <span class="component-origin"${integrated ? " data-integrated" : ""}>${esc(meta.join(" · "))}</span>
              </span>
              <span class="component-try-label" data-try-open>${direct ? t("展开", "More") : t("试用", "Try")}${icon("arrow-down")}</span>
              <span class="component-try-label" data-try-close>${t("收起", "Close")}${icon("x")}</span>
            </button>
            <a class="component-source" data-open="${key(item)}" data-viewer-tab="code"
              aria-label="${esc(t(`查看${l(item.name)}的源码`, `Source for ${l(item.name)}`))}"
              href="${href(item.type, item.id, { tab: "code" })}">${icon("code-xml")}${t("源码", "Code")}</a>
            ${hasMotionPreview(item.id) ? `<div class="component-motion-preview" inert aria-hidden="true" hidden></div>
              <button type="button" class="component-motion-toggle icon-button" hidden></button>` : ""}
            <div class="component-trial"${direct ? " data-direct" : ""} id="component-try-${item.id}" hidden></div>
          </li>`;
          })
          .join("")}</ul>
        ${more}
      </section>`;
  directObserver.disconnect();
  covers?.disconnect();
  reconcileResults(results, html);
  const sort = maybe(".component-order", results);
  if (sort) {
    const field = sort.querySelector("select");
    if (field) field.value = order;
    sort.onchange = (event) => {
      if (!(event.target instanceof HTMLSelectElement)) return;
      order = event.target.value;
      snapshot = new Map(usage);
      updateResults();
    };
  }
  covers = observeCovers(results, "100px");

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
          mountTrial(motionPanel, dependencies, resource, true);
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
    element(".component-source", row).hidden = open;
    const direct = panel.hasAttribute("data-direct");
    panel.hidden = !open && !direct;
    if (open || direct) {
      if (!panel.firstElementChild) mountTrial(panel, dependencies, resource);
      const tools = element(".component-trial-tools", panel);
      tools.hidden = !open;
      if (direct) {
        tools.id = panel.id + "-tools";
        trigger.setAttribute("aria-controls", tools.id);
        const stage = element(".component-trial-stage", panel);
        if (deferred.has(stage)) directObserver.observe(stage);
      }
      const context = element("[data-trial-context]", panel);
      context.hidden = !platform;
      context.setAttribute(
        "href",
        dependencies.href("designs", "", { platform }),
      );
      if (focusLinked && linked && resource.id === linked.id) {
        // Navigation resets scroll after a synchronous render. Align the
        // linked card after that reset, leaving room for taller demos to grow.
        trigger.focus({ preventScroll: true });
        requestAnimationFrame(() => {
          if (trigger === document.activeElement && !panel.hidden)
            row.scrollIntoView({ block: "start", behavior: "instant" });
        });
      }
    } else {
      panel.replaceChildren();
      row.style.removeProperty("--trial-height");
    }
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

const trialFrames = ":is(.component-trial, .component-motion-preview) iframe";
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

/** @param {HTMLElement} panel @param {Dependencies} dependencies @param {Resource} resource @param {boolean} [automatic] */
function mountTrial(panel, { appState, l, href, t, saveButton }, resource, automatic = false) {
  // Compact hosts hide duplicate headings and fit fixed-height motion stages.
  const compact = resource.sourceId === "galaxy" || resource.sourceId === "ui-moments" ||
    resource.sourceId === "effect-atlas" || hasMotionPreview(resource.id);
  const preview = panel.hasAttribute("data-direct")
    ? directPreviewURL
    : compact ? inlinePreviewURL : embeddedPreviewURL;
  const url = new URL(
    preview(
      resourcePreview(
        resource,
        appState.locale,
        document.documentElement.dataset.theme,
      ),
    ),
    location.href,
  );
  if (automatic) url.searchParams.set("motion-preview", "1");
  const waitsForDemo = url.searchParams.has("item") || url.searchParams.get("embed") === "ui";
  const tools = automatic ? "" : `<div class="component-trial-tools">
    <div class="component-trial-actions" role="group" aria-label="${t("组件操作", "Component actions")}">
      <a data-open="${key(resource)}" href="${href(resource.type, resource.id)}" aria-label="${t("打开大画布", "Open full preview")}">${icon("maximize")}${t("大画布", "Open")}</a>
      <a data-open="${key(resource)}" data-viewer-tab="code" href="${href(resource.type, resource.id, { tab: "code" })}" aria-label="${t("查看源码", "View source")}">${icon("code-xml")}${t("源码", "Code")}</a>
      ${saveButton(resource, true)}
      <button type="button" data-card-prompt="${key(resource)}" aria-label="${t("复制提示词", "Copy prompt")}" title="${t("复制提示词", "Copy prompt")}">${icon("copy")}${t("提示词", "Copy")}</button>
      <button type="button" data-ai="current" data-item="${key(resource)}" aria-label="${t("分享给 AI", "Share with AI")}">${icon("link")}AI</button>
      <a href="${href("compose", "", { reference: key(resource) })}" aria-label="${t("组合提示词", "Use in a prompt")}">${icon("layers")}${t("组合", "Compose")}</a>
    </div>
    <a class="text-link" data-trial-context hidden>${t("同场景案例", "Designs for this platform")}${icon("arrow-up-right")}</a>
  </div>`;
  panel.innerHTML = `${tools}<div class="component-trial-stage" data-state="loading">
      <div class="component-trial-status"><p role="status">${t("正在加载演示…", "Loading demo…")}</p>
        <button type="button" class="button" hidden>${t("重试", "Retry")}</button>
      </div>
    </div>`;
  const stage = element(".component-trial-stage", panel);
  // A connected iframe creates a document even without a src. Keep it
  // detached until this trial actually approaches the viewport.
  const frame = document.createElement("iframe");
  frame.title = l(resource.name);
  frame.dataset.resource = resource.id;
  if (automatic) frame.tabIndex = -1;
  else frame.allow = "clipboard-write";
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
    // Measure once after mount. Changes inside a running demo must not move
    // neighbouring cards. Long pages keep their own scroll and full-view link.
    if (!automatic) {
      const root = frame.contentDocument?.scrollingElement;
      if (root && root.scrollHeight > root.clientHeight + 1)
        panel.closest("li")?.style.setProperty("--trial-height", `${root.scrollHeight}px`);
    }
  };
  frames.set(frame, { ready, failed });
  frame.addEventListener("load", () => {
    const preview = frame.contentDocument;
    if (preview?.URL === "about:blank") return;
    if (resource.sourceId === "dawnui") {
      if (dawnPreviewReady(preview)) ready();
      else failed();
      return;
    }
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
    if (!frame.isConnected) stage.append(frame);
  };
  retry.addEventListener("click", start);
  if (panel.hasAttribute("data-direct")) deferred.set(stage, start);
  else start();
}
