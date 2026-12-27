// @ts-check
import { appearance } from "./appearance.js";
import { element, maybe, all } from "./dom.js";
import { icon } from "../icons.js";
import { replaceShellHTML } from "../shell/host.ts";
import { escapeHTML as esc } from "./html.js";
import { designScope, isGallery } from "./library-classification.js";
import { parseHash } from "./navigation.js";
import { resourceTags, interactions, visualStyles } from "../resource-tags.js";
import { resourcePresentation } from "../presentation.js";
import { responsiveCovers, coverSrcset, coverURL, cardCoverURL } from "../preview-covers.js";
import {
  getCase,
  libraries,
} from "../catalog.js";

/** @param {import("./types").Resource} r */
export const key = (r) => `${r.type}:${r.id}`;

/** @type {Record<string,[string,string]>} */
export const types = {
  component: ["组件", "Component"],
  block: ["区块", "Block"],
  page: ["页面", "Page"],
  case: ["完整案例", "System"],
};

export { coverURL };

/** @param {HTMLImageElement} image @param {import("./types").Theme} theme */
export function loadCover(image, theme) {
  const url = cardCoverURL(image.dataset.cover || "", theme, image.dataset.coverVersion);
  const source = image.parentElement?.querySelector("source");
  if (source) source.srcset = coverSrcset(url);
  if (image.getAttribute("src") !== url) image.src = url;
  image.removeAttribute("data-deferred");
}

/** @type {{light:string, dark:string, members:string[]} | undefined} */
const packs = import.meta.env.ATLAS_COVER_PACKS;
// Narrow screens and filtered galleries normally have no group to wait for.
export let coverPackReady = Promise.resolve();

/** @param {string} url @param {HTMLImageElement[]} group @param {import("./types").Theme} theme */
async function loadCoverPack(url, group, theme) {
  const request = new AbortController();
  const startTimer = () => setTimeout(() => request.abort(), 4000);
  const current = () => document.documentElement.dataset.theme === theme;
  let timeout = startTimer();
  let next = 0;
  /** @param {unknown} data */
  function show(data) {
    if (typeof data !== "string" || !data) return false;
    const image = group[next++];
    if (current() && image.isConnected)
      image.src = "data:image/webp;base64," + data;
    return true;
  }
  try {
    const response = await fetch(url, { priority: "low", signal: request.signal });
    if (!response.ok || !response.body) return;
    // Keep a native JSON consumer for the final batch. A stream reader alone
    // can report a cancelled transfer in Chromium even after reading all bytes.
    const complete = response.clone().json().catch(() => null);
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      // A progressing download can take longer than the idle timeout.
      clearTimeout(timeout);
      timeout = startTimer();
      pending += decoder.decode(value);
      if (pending.endsWith("]")) continue;
      // writePacks emits only base64 strings, which cannot contain commas.
      const parts = pending.split(",");
      pending = parts.pop() || "";
      for (const part of parts) {
        if (next >= group.length - 1 || (next === 0 && part[0] !== "[")) return;
        if (!show(JSON.parse(next ? part : part.slice(1)))) return;
      }
    }
    const data = await complete;
    if (Array.isArray(data) && data.length === group.length) {
      for (const item of data.slice(next)) {
        if (!show(item)) break;
      }
    }
  } catch {
    // Network errors, idle timeouts and invalid JSON share the same fallback.
  } finally {
    clearTimeout(timeout);
    if (next < group.length) request.abort();
    if (current()) {
      for (const image of group.slice(next)) {
        if (image.isConnected) loadCover(image, theme);
      }
    }
  }
}

/** @param {HTMLImageElement[]} images @param {import("./types").Theme} theme */
export function loadCovers(images, theme) {
  const group = packs?.members.map((cover) =>
    images.find((img) => img.dataset.coverVersion && img.dataset.cover === cover),
  );
  if (!packs || !group?.every((img) => img !== undefined)) {
    for (const img of images) loadCover(img, theme);
    return;
  }
  for (const img of images) {
    if (group.includes(img)) img.removeAttribute("data-deferred");
    else loadCover(img, theme);
  }
  coverPackReady = loadCoverPack(packs[theme], group, theme);
}

/** @param {HTMLElement} container */
export function observeCovers(container, rootMargin = "240px") {
  // Native lazy loading fetches the next several screens even on a phone.
  const covers = new IntersectionObserver((entries) => {
    const images = [];
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.isConnected || !(target instanceof HTMLImageElement)) continue;
      covers.unobserve(target);
      if (target.hasAttribute("data-deferred")) images.push(target);
    }
    if (images.length) loadCovers(images, document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, { rootMargin });
  for (const image of all("img[data-deferred]", container)) covers.observe(image);
  return covers;
}

export { validFavorite } from "./favorite-data.js";

/** @param {import("./types").BaseDependencies & {shellTheme:()=>import("./types").Theme}} dependencies */
export function createResourceViews({
  appState,
  t,
  href,
  l,
  shellTheme,
}) {
  function header() {
    document.documentElement.lang = appState.locale;
    element("#sidebar").innerHTML = "";
    const { view } = appState.route;
    const activeView = view === "compose" ? "prompts"
      : ["pages", "cases", "page", "case"].includes(view) ? "designs"
      : ["explore", "components", "blocks", "motion", "component", "block"].includes(view) ? "library"
      : view;
    const nav = [
      ["home", "首页", "Home"],
      ["library", "组件库", "Components"],
      ["designs", "界面设计", "Interface design"],
      ["prompts", "提示词", "Prompts"],
    ].map(([destination, zh, en]) => {
      const label = t(zh, en);
      const active = activeView === destination;
      return `<a data-primary-view="${destination}" href="${href(destination)}" class="${active ? "active" : ""}" aria-label="${label}" ${active ? 'aria-current="page"' : ""}><span class="nav-label">${label}</span></a>`;
    }).join("");
    const more = [
      ["guidance", "设计指导", "Design guidance"],
      ["tools", "资源导航", "Resource directory"],
      ["guide", "使用指南", "How to reuse"],
      ["resources", "来源与许可", "Sources & licenses"],
    ].map(([destination, zh, en]) =>
      `<a data-primary-view="${destination}" href="${href(destination)}" ${view === destination ? 'aria-current="page"' : ""}>${t(zh, en)}</a>`
    ).join("");
    replaceShellHTML(
      element("#topbar"),
      `<div class="market-header"><a class="brand" href="${href("home")}" aria-label="${t("UI 设计图鉴首页", "UI Design Atlas home")}"><img class="brand-mark brand-light" src="./logo.svg" loading="lazy" fetchpriority="low" width="32" height="32" alt=""><img class="brand-mark brand-dark" src="./logo-reverse.svg" loading="lazy" fetchpriority="low" width="32" height="32" alt=""><span class="brand-name">atlas<span class="brand-dot">.</span></span></a><nav class="market-navigation" data-shell-group data-shell-key="primary-navigation" data-shell-variant="underline" aria-label="${t("主导航", "Main navigation")}">${nav}</nav><div class="market-header-actions"><a class="saved-shortcut icon-button ${appState.route.view === "favorites" ? "active" : ""}" data-primary-view="favorites" href="${href("favorites")}" aria-label="${t("我的收藏", "Saved")}" title="${t("我的收藏", "Saved")}" ${appState.route.view === "favorites" ? 'aria-current="page"' : ""}>${icon("bookmark")}<small data-favorite-count${appState.favorites.size ? "" : " hidden"}>${appState.favorites.size}</small></a><details data-shell-navigation><summary class="atlas-menu-trigger more-nav-trigger" aria-label="${t("更多资料", "More resources")}">•••</summary><span class="atlas-menu-content">${more}<a href="https://github.com/Xiiiing/ui-design-atlas" target="_blank" rel="noopener noreferrer">GitHub</a></span></details>${appearance(t)}<button class="icon-button" data-search aria-label="${t("搜索设计", "Search designs")}" title="${t("搜索设计", "Search designs")}">${icon("search")}</button>${language()}</div></div>`,
    );
    element("#footer").innerHTML =
      `<div class="market-footer"><a class="brand" href="${href("home")}" aria-label="${t("UI 设计图鉴首页", "UI Design Atlas home")}"><img class="brand-mark brand-light" src="./logo.svg" loading="lazy" fetchpriority="low" width="32" height="32" alt=""><img class="brand-mark brand-dark" src="./logo-reverse.svg" loading="lazy" fetchpriority="low" width="32" height="32" alt=""><span>atlas.</span></a><span>${t("找到喜欢的界面，把设计与代码一起带走。", "Find an interface. Take its ideas and code.")}</span><a href="${href("resources")}">${t("来源与许可", "Sources & licenses")}</a><a href="${href("guide")}">${t("使用指南", "How to reuse")}</a></div>`;
    element("#copy-title").textContent = t("复制内容", "Copy content");
    element("#copy-help").textContent = t(
      "请选择并复制下方内容。",
      "Select and copy the text below.",
    );
    element(".search-dialog-footer span").textContent = t(
      "↵ 打开 · Esc 关闭",
      "↵ Open · Esc Close",
    );
    element("#quick-search").placeholder = t(
      "搜索界面、提示词、Skill…",
      "Search interfaces, prompts or skills…",
    );
  }

  /** @type {import("./types").Card} */
  const labelType = (r) => t(...types[r.type]);

  /** @param {string} url @param {string} label */
  const external = (url, label) =>
    `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("arrow-up-right")}</a>`;

  /** @param {import("./types").Resource} r @param {boolean} [showLabel] */
  function saveButton(r, showLabel = false) {
    return `<button class="icon-button asset-save ${appState.favorites.has(key(r)) ? "saved" : ""}" data-save="${key(r)}" aria-pressed="${appState.favorites.has(key(r))}" aria-label="${t("收藏", "Save")} ${esc(l(r.name))}">${icon("bookmark")}${showLabel ? t("收藏", "Save") : ""}</button>`;
  }

  function language(viewer = false) {
    return `<select data-shell-control data-locale id="${viewer ? "locale" : "site-locale"}" aria-label="${t("语言", "Language")}"><option value="zh-CN" ${appState.locale === "zh-CN" ? "selected" : ""}>中文</option><option value="en" ${appState.locale === "en" ? "selected" : ""}>English</option></select>`;
  }

  /** @param {string} name @param {string} value */
  function tagURL(name, value) {
    const context = appState.originBrowse
      ? parseHash(appState.originBrowse.hash)
      : appState.route;
    const params = context.view === "home" ? {} : Object.fromEntries(context.params);
    for (const field of ["panel", "tab", "theme", "page"]) delete params[field];
    params[name] = value;
    if (name === "category" && value !== context.params.get("category")) delete params.compare;
    return href(
      types[context.view] || ["home", "discover"].includes(context.view)
        ? "explore"
        : context.view,
      "",
      params,
    );
  }

  /** @param {import("./types").Resource} r */
  function tagLinks(r, full = false) {
    const tags = resourceTags(r, appState.locale)
      .filter((tag) => full || tag.name !== "interaction")
      .slice(0, full ? undefined : 2);
    if (full)
      for (const value of r.interactions) {
        if (
          !tags.some((tag) => tag.name === "interaction" && tag.value === value)
        )
          tags.push({
            name: "interaction",
            value,
            label: t(...interactions[value]),
          });
      }
    const redundant = new Set(
      [
        ...tags.map((tag) => tag.label),
        l(r.name),
        labelType(r),
        t("动效", "Motion"),
        t("交互", "Interaction"),
      ].map((label) => label.toLowerCase()),
    );
    return `<div class="resource-tags" aria-label="${t("标签", "Tags")}">${tags.map((tag) => `<a href="${tagURL(tag.name, tag.value)}" data-resource-tag="${tag.name}" data-tag-value="${esc(tag.value)}">${esc(tag.label)}</a>`).join("")}${
      full
        ? [...new Set(l(r.tags) || [])]
            .filter((label) => !redundant.has(label.toLowerCase()))
            .map((label) => `<span>${esc(label)}</span>`)
            .join("")
        : ""
    }</div>`;
  }

  /** @param {import("./types").Resource} r */
  function card(r) {
    const framing = resourcePresentation(r);
    const gallery = isGallery(appState.route.view);
    const inline = !gallery && framing.mode === "inline";
    const scope = designScope(r);
    const name =
      r.type === "page" && r.caseId
        ? `${l(getCase(r.caseId)?.name || r.name).split(" · ")[0]} · ${l(r.name)}`
        : gallery && scope === "page" ? l(r.name).replace(/区块$/, "页") : l(r.name);
    // The integration library already has its own style filter in the footer.
    const badges = r.sourceId === "ui-moments" ? [r.sourceId] : r.libraryIds;
    const cover = coverURL(r.cover, shellTheme());
    const source = responsiveCovers.has(r.cover)
      ? `<source type="image/webp" srcset="${esc(coverSrcset(cover))}" sizes="(max-width: 599px) 90vw, (max-width: 899px) 90vw, (max-width: 1199px) 60vw, 620px">`
      : "";
    return `<article class="asset-card card" data-resource="${key(r)}" data-layout="${framing.layout}" data-experience="${inline ? "inline" : "canvas"}" ${inline ? 'data-preview-state="idle"' : ""} data-cover-layout="${framing.layout}">
  <div class="asset-preview"><picture>${source}<img data-cover="${esc(r.cover)}" src="${esc(cover)}" alt="${esc(name)}" loading="lazy" decoding="async" width="${framing.width}" height="${framing.height}"></picture>${inline ? `<div class="asset-live" data-live="${key(r)}"></div><button class="asset-cover-link" type="button" data-start-preview><span><span data-preview-label>${t("启动预览", "Start preview")}</span><span class="sr-only"> ${esc(name)}</span></span></button><span class="sr-only" role="status" data-preview-status></span>` : `<a class="asset-cover-link" data-open="${key(r)}" href="${href(r.type, r.id)}" aria-label="${t("打开体验", "Open experience")} ${esc(name)}"><span>${icon("arrow-up-right")}${t("打开体验", "Open experience")}</span></a>`}</div>
  ${gallery ? "" : `<span class="asset-type">${labelType(r)}</span>`}<span class="asset-style">${t(...visualStyles[r.styleIds[0]])}</span>
  <div class="asset-caption"><a data-open="${key(r)}" ${gallery ? "" : "data-details"} href="${href(r.type, r.id, gallery ? {} : { panel: "details" })}">${esc(name)}</a>${gallery ? "" : `<span class="asset-libraries">${badges.map((id) => `<span class="library-badge" title="${esc(libraries[id].name)}">${esc(libraries[id].name)}</span>`).join("")}</span>`}</div>
  ${gallery ? "" : `<p class="asset-description" id="description-${r.id}" title="${esc(l(r.description))}">${esc(l(r.description))}</p>`}<div class="asset-footer">${gallery ? "" : tagLinks(r)}
  <div class="asset-actions">${saveButton(r)}<details data-shell-card-menu><summary class="atlas-menu-trigger card-menu-trigger" aria-label="${t("更多操作", "More actions")}">•••</summary><span data-card-actions><button class="icon-button" data-card-prompt="${key(r)}" aria-label="${t("复制提示词", "Copy prompt")}" title="${t("复制提示词", "Copy prompt")}">${icon("copy")}</button><a class="icon-button" data-open="${key(r)}" data-details href="${href(r.type, r.id, { panel: "details" })}" aria-label="${t("查看详情", "Details")}" title="${t("查看详情", "Details")}">${icon("panel-right")}</a></span></details></div></div></article>`;
  }

  return {
    header,
    labelType,
    external,
    saveButton,
    language,
    tagURL,
    tagLinks,
    card,
  };
}
