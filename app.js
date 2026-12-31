// @ts-check
import { element, maybe, all } from "./atlas/dom.js";
import { cycleAppearance } from "./atlas/appearance.js";
import {
  isComposing,
  beginComposition,
  endComposition,
  createInputScheduler,
} from "./atlas/input.js";
import { createFavorites } from "./atlas/favorites.js";
import { readFavorites } from "./atlas/favorite-data.js";
import { createFilterActions } from "./atlas/filter-actions.js";
import { reconcileResults } from "./atlas/results.js";
import { loadResourceDetails } from "./atlas/resource-data.js";
import { types, key, loadCover, loadCovers, coverPackReady } from "./atlas/resource-views.js";
import {
  replaceShellHTML,
  scrollBrowseTo,
  setFieldValue,
} from "./shell/host.ts";
import { parse, parseHash } from "./atlas/navigation.js";
import {
  findResource,
  loadDescriptions,
  resourcePreview,
  resourcePrompt,
  listedResources,
  getCase,
} from "./catalog.js";
import { createLiveCards } from "./live-cards.js";
import { embeddedPreviewURL } from "./presentation.js";
import { icon } from "./icons.js";
import { createNavigationActions } from "./atlas/navigation-actions.js";
import { createNavigation } from "./atlas/navigation.js";
import { createClipboard } from "./atlas/clipboard.js";
import { createResourceViews } from "./atlas/resource-views.js";

import { createLazyViewer } from "./atlas/viewer-loader.js";
import { eagerCoverCount, isGallery } from "./atlas/library-classification.js";
import { createBrowse } from "./atlas/browse.js";

/** @type {import("./atlas/types").AppState} */
const appState = {
  locale: "zh-CN",
  favorites: new Set(),
  route: parse(),
  selected: null,
  detailResource: null,
  tab: "notes",
  theme: "light",
  width: 0,
  fit: true,
  limit: 24,
  previewLoadTimer: undefined,
  viewerThemeTarget: null,
  browseFiltersExpanded: undefined,
  originBrowse: null,
  currentFiles: {},
  previewValues: new Map(),
  renderedNavigation: undefined,
  previewResizeObserver: null,
};
const main = element("#main");
/** @type {Promise<ReturnType<typeof import("./atlas/guidance-views.js").createGuidanceViews>>|undefined} */
let guidanceController;
/** @type {Awaited<typeof guidanceController>} */
let guidanceUI;
let guidanceSerial = 0;
/** @type {(() => void)|undefined} */
let disposeHome;
/** @type {typeof import("./atlas/saved-content.js").savedContent|undefined} */
let savedContent;
/** @type {Promise<void>|undefined} */
let savedLoad;
function renderHome() {
  const serial = guidanceSerial;
  // A language change remounts the home screen without leaving the page.
  const input = main.querySelector(".home-search input");
  const query = input instanceof HTMLInputElement ? input.value : "";
  appState.originBrowse = null;
  document.title = "UI Design Atlas";
  replaceShellHTML(main, "");
  void import("./atlas/home.js")
    .then(({ mountHome }) => {
      if (serial !== guidanceSerial) return;
      disposeHome = mountHome(main, {
        favorites: appState.favorites,
        href,
        l,
        t,
        shellTheme,
        params: appState.route.params,
        updateLocation(params) {
          history.replaceState(
            history.state,
            "",
            href("home", "", Object.fromEntries(params)),
          );
          appState.route = parse();
          appState.renderedNavigation =
            location.href + JSON.stringify(history.state);
        },
      });
      if (query) {
        const next = main.querySelector(".home-search input");
        if (next instanceof HTMLInputElement) next.value = query;
      }
      const browse = history.state?.browse;
      if (browse) {
        scrollBrowseTo(browse.scroll);
        if (browse.workflowFocus === "home-case")
          maybe("[data-exhibit-open]")?.focus({ preventScroll: true });
      }
    })
    .catch(() => {
      if (serial === guidanceSerial)
        replaceShellHTML(
          main,
          `<p role="alert">${t("案例展台加载失败。", "The exhibition could not be loaded.")} <a href="${href("library")}">${t("浏览组件库", "Browse components")}</a></p>`,
        );
    });
}
function renderGuidance() {
  const serial = ++guidanceSerial;
  replaceShellHTML(main, `<p role="status">${t("正在加载…", "Loading…")}</p>`);
  guidanceController ||= import("./atlas/guidance-views.js")
    .then(({ createGuidanceViews }) =>
      createGuidanceViews({ appState, t, l, href, copy, download, notify }),
    )
    .catch((error) => {
      guidanceController = undefined;
      throw error;
    });
  void guidanceController
    .then(async (controller) => {
      if (serial !== guidanceSerial) return;
      guidanceUI = controller;
      await controller.mount(main);
    })
    .catch(() => {
      if (serial === guidanceSerial)
        replaceShellHTML(
          main,
          `<div class="market-empty"><h1>${t("内容工具加载失败", "Content tools could not be loaded")}</h1><button class="button" data-retry-guidance-module>${t("重试", "Retry")}</button></div>`,
        );
    });
}

try {
  appState.locale =
    localStorage.getItem("atlas-language") === "en" ? "en" : "zh-CN";
} catch {}

try {
  appState.favorites = readFavorites(
    localStorage.getItem("design-atlas-favorites"),
  );
} catch {
  appState.favorites = new Set();
}

const shellTheme = () =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/** @type {import("./atlas/types").Translate} */
const t = (zh, en) => (appState.locale === "en" ? en : zh);
/** @type {import("./atlas/types").Localize} */
const l = (v) =>
  v && typeof v === "object" && "zh-CN" in v && "en" in v
    ? v[appState.locale]
    : v;

/** @type {import("./atlas/types").Href} */
const href = (view = "library", id = "", params = {}) =>
  "#" +
  view +
  (id ? "/" + id : "") +
  "?" +
  new URLSearchParams({ lang: appState.locale, ...params });

window.addEventListener(
  "scroll",
  () => {
    syncNavigation();
    rememberSection(true);
  },
  { passive: true },
);

function render() {
  guidanceSerial++;
  disposeHome?.();
  disposeHome = undefined;
  guidanceUI?.dispose();
  main.classList.remove("has-guidance");
  listInput.cancel();
  stopAllLive();
  stopBrowsePreviews();
  clearTimeout(appState.previewLoadTimer);
  appState.previewResizeObserver?.disconnect();
  appState.renderedNavigation = location.href + JSON.stringify(history.state);
  const d = element("#asset-dialog");
  if (d.open) d.close();
  replaceShellHTML(d, "");
  appState.selected = null;
  appState.route = parse();
  if (appState.route.view === "discover") {
    history.replaceState(
      history.state,
      "",
      "#explore?" + appState.route.params,
    );
    appState.route = parse();
  }
  const routeLocale = appState.route.params.get("lang");
  const routeTheme = appState.route.params.get("theme");
  if (routeLocale === "zh-CN" || routeLocale === "en")
    appState.locale = routeLocale;
  if (routeTheme === "dark" || routeTheme === "light")
    appState.theme = routeTheme;
  header();
  main.classList.toggle("atlas-gallery", isGallery(appState.route.view));
  main.classList.toggle("atlas-home", appState.route.view === "home");
  main.classList.toggle("atlas-prompts", appState.route.view === "prompts");
  main.classList.toggle("library-page", !types[appState.route.view]);
  element("#topbar").hidden = false;
  element("#footer").hidden = appState.route.view === "home";
  fullscreen.reset();
  document.body.classList.remove(
    "is-viewer",
    "is-experience",
    "is-gallery-experience",
  );
  if (appState.route.view === "home") return renderHome();
  if (types[appState.route.view]) {
    const r = findResource(appState.route.id || "", appState.route.view);
    if (r) {
      appState.originBrowse = history.state?.background || null;
      if (
        appState.originBrowse &&
        isGallery(parseHash(appState.originBrowse.hash).view)
      )
        document.body.classList.add("is-gallery-experience");
      if (routeTheme !== "light" && routeTheme !== "dark")
        appState.theme = shellTheme();
      // Reserve the compact toolbar while the viewer module is in flight.
      document.body.classList.add("is-experience");
      element("#footer").hidden = true;
      showViewer(r);
      return;
    }
    replaceShellHTML(
      main,
      `<div class="market-empty">${t("没有找到这个资源。", "Resource not found.")} <a href="${href()}">${t("返回市场", "Back to market")}</a></div>`,
    );
    return;
  }
  if (["prompts", "guidance", "tools", "compose"].includes(appState.route.view)) {
    renderGuidance();
    return;
  }
  if (["resources", "guide"].includes(appState.route.view)) {
    const serial = ++guidanceSerial;
    const view = appState.route.view;
    replaceShellHTML(
      main,
      `<p role="status">${t("正在加载…", "Loading…")}</p>`,
    );
    void import("./atlas/info-views.js")
      .then(({ createInfoViews }) => {
        if (serial !== guidanceSerial) return;
        const views = createInfoViews({ t, external });
        replaceShellHTML(
          main,
          view === "resources" ? views.sourcePage() : views.guidePage(),
        );
      })
      .catch(() => {
        if (serial === guidanceSerial)
          replaceShellHTML(
            main,
            `<div class="market-empty"><p>${t("内容加载失败，请重试。", "Content could not be loaded. Please retry.")}</p><button class="button" data-retry-info>${t("重试", "Retry")}</button></div>`,
          );
      });
    return;
  }
  if (appState.route.view === "favorites" && !savedContent) {
    const serial = ++guidanceSerial;
    replaceShellHTML(
      main,
      `<p role="status">${t("正在读取收藏…", "Loading saved content…")}</p>`,
    );
    savedLoad ||= import("./atlas/saved-content.js")
      .then((module) => {
        savedContent = module.savedContent;
      })
      .catch((error) => {
        savedLoad = undefined;
        throw error;
      });
    void savedLoad
      .then(() => {
        if (serial === guidanceSerial) render();
      })
      .catch(() => {
        if (serial === guidanceSerial)
          replaceShellHTML(
            main,
            `<div class="market-empty"><h1>${t("收藏工具加载失败", "Saved content could not be loaded")}</h1><button class="button" data-retry-saved>${t("重试", "Retry")}</button></div>`,
          );
      });
    return;
  }
  appState.originBrowse = null;
  appState.limit = history.state?.browse?.limit || history.state?.limit || 24;
  replaceShellHTML(main, listing());
  const b = history.state?.browse;
  const results = element("#results");
  const hash = location.hash;
  restoreFilters(() => {
    if (!b) return;
    requestAnimationFrame(() => {
      if (!results.isConnected || location.hash !== hash) return;
      scrollBrowseTo(b.scroll);
      if (b.workflowFocus)
        maybe(`[data-workflow-link="${CSS.escape(b.workflowFocus)}"]`)?.focus({
          preventScroll: true,
        });
      else if (b.focus)
        maybe(
          `[data-resource="${b.focus}"] ${b.focusSelector || "[data-open]"}`,
        )?.focus({ preventScroll: true });
    });
  });
  document.title = t("UI 资源市场", "UI marketplace") + " · UI Design Atlas";
}

const liveCards = createLiveCards({
  resource: (/** @type {HTMLElement} */ card) => {
    const [type, id] = (card.dataset.resource || "").split(":");
    return findResource(id, type);
  },
  url: (/** @type {import("./atlas/types").Resource} */ r) =>
    resourcePreview(r, appState.locale, shellTheme()),
  config: () => ({ locale: appState.locale, theme: shellTheme() }),
  label: (/** @type {import("./atlas/types").Resource} */ r) => l(r.name),
  start: () => t("启动预览", "Start preview"),
  retry: () => t("重试预览", "Retry preview"),
  failure: () => t("体验加载失败", "Experience could not be loaded"),
  loading: () => t("正在加载体验…", "Loading experience…"),
});
const stopAllLive = () => liveCards.stop();
const observeCards = () =>
  liveCards.observe(all('.asset-card[data-experience="inline"]'));

const { rememberSection, syncNavigation, navigationChanged, activatePrimary } =
  createNavigation({ appState, href, render });

const { notify, copy, download } = createClipboard({ t });

const {
  header,
  labelType,
  external,
  saveButton,
  language,
  tagURL,
  tagLinks,
  card,
} = createResourceViews({ appState, t, href, l, shellTheme });

/** @type {Promise<ReturnType<typeof import("./atlas/source-code.js").createSourceCode>>|undefined} */
let sourceController;
let sourceLoadSerial = 0;
/** @param {import("./atlas/types").Resource} resource @param {string} [scope] */
async function loadCode(resource, scope) {
  const target = maybe("#full-code");
  if (!target) return;
  const serial = ++sourceLoadSerial;
  const language = appState.locale;
  const active = () =>
    serial === sourceLoadSerial &&
    target.isConnected &&
    appState.selected?.id === resource.id &&
    appState.selected?.type === resource.type &&
    appState.tab === "code" &&
    appState.locale === language;
  const sourceScope = scope === "project" ? "project" : "resource";
  replaceShellHTML(
    target,
    `<p role="status">${t("正在读取源码…", "Loading source…")}</p>`,
  );
  try {
    sourceController ||= import("./atlas/source-code.js")
      .then(({ createSourceCode }) =>
        createSourceCode({ appState, t, external }),
      )
      .catch((error) => {
        sourceController = undefined;
        throw error;
      });
    const controller = await sourceController;
    if (active()) return await controller.loadCode(resource, sourceScope);
  } catch {
    if (active())
      replaceShellHTML(
        target,
        `<p role="alert">${t("源码工具加载失败，请重新加载页面重试。", "Source tools could not be loaded. Reload the page to retry.")}</p><button class="button" data-reload-source>${t("重新加载页面", "Reload page")}</button>`,
      );
  }
}

const {
  fullscreen,
  handlePreviewAction,
  handleSourceAction,
  inspector,
  promptText,
  showViewer,
  previewLoadState,
  openResource,
  closeViewer,
  syncDetailsPanel,
  toggleDetails,
  scalePreview,
  currentPrompt,
  syncPage,
  updateContext,
  sendPreviewTheme,
  acceptPreviewTheme,
  updateThemeURL,
} = createLazyViewer({
  appState,
  labelType,
  copy,
  download,
  t,
  saveButton,
  l,
  tagLinks,
  loadCode,
  language,
  stopAllLive,
  main,
  shellTheme,
  href,
  render,
});

const { listing, filtered, updateResults, restoreFilters, pickExample, stopBrowsePreviews } =
  createBrowse({
    appState,
    t,
    card,
    saveButton,
    href,
    l,
    observeCards,
    extraSaved: (values, domain) =>
      savedContent?.({ appState, t, l, href }, values, domain) || {
        count: 0,
        html: "",
        counts: {},
      },
  });

const handleNavigationClick = createNavigationActions({
  activatePrimary,
  tagURL,
  openResource,
});

const favoriteActions = createFavorites({ appState, t, notify, updateResults });

/** @type {ReturnType<typeof import("./atlas/search.js").createSearch>|undefined} */
let searchController;
/** @type {Promise<NonNullable<typeof searchController>>|undefined} */
let searchLoad;
function ensureSearch() {
  searchLoad ||= Promise.all([import("./atlas/search.js"), loadDescriptions()])
    .then(
      ([{ createSearch }]) =>
        (searchController = createSearch({ href, l, labelType, t })),
    )
    .catch((error) => {
      searchLoad = undefined;
      throw error;
    });
  return searchLoad;
}
function openSearch() {
  void ensureSearch()
    .then((controller) => controller.openSearch())
    .catch(() =>
      notify(
        t("搜索工具读取失败，请重试。", "Search could not be loaded. Retry."),
      ),
    );
}
function searchResults() {
  searchController?.searchResults();
}
/** @param {KeyboardEvent} event */
function handleSearchKeys(event) {
  if (searchController) return searchController.handleSearchKeys(event);
  if (
    !isComposing(event) &&
    (event.metaKey || event.ctrlKey) &&
    event.key.toLowerCase() === "k"
  ) {
    event.preventDefault();
    openSearch();
  }
}

const listInput = createInputScheduler(() => updateResults(true));
const handleFilterAction = createFilterActions({
  appState,
  updateResults,
  cancelInput: () => listInput.cancel(),
});
document.addEventListener("compositionstart", (event) => {
  beginComposition(event);
  if (
    event.target instanceof HTMLInputElement &&
    event.target.matches("#filters [name=q]")
  )
    listInput.cancel();
});
document.addEventListener("compositionend", (event) => {
  if (!(event.target instanceof HTMLInputElement)) return;
  endComposition(event);
  if (
    event.target.matches("#filters [name=q]")
  ) {
    appState.limit = 24;
    listInput.schedule();
  }
  if (event.target.id === "quick-search") searchResults();
});

document.addEventListener("submit", (e) => {
  if (!(e.target instanceof HTMLFormElement)) return;
  if (e.target.id !== "filters") return;
  e.preventDefault();
  if (isComposing({ target: element("#filters [name=q]") })) return;
  listInput.cancel();
  updateResults(true);
});
const nativeMenus = "details[open]:is([data-shell-navigation], [data-shell-card-menu])";
document.addEventListener("click", async (e) => {
  if (!(e.target instanceof Element)) return;
  for (const menu of all(nativeMenus)) {
    if (menu.querySelector("summary")?.contains(e.target)) continue;
    if (menu instanceof HTMLDetailsElement) menu.open = false;
  }
  if (e.target.closest("a, [data-open], [data-related]")) {
    listInput.flush();
    guidanceUI?.flush();
  }
  if (handleNavigationClick(e)) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ai) {
    listInput.flush();
    try {
      const { shareAI } = await import("./atlas/share-ai.js");
      if (!b.isConnected) return;
      const [type, id] = (b.dataset.item || "").split(":");
      const current = id ? findResource(id, type) : appState.selected;
      const filters = maybe("#filters");
      if (filters && appState.route.params.get("q")?.trim())
        await loadDescriptions();
      const domain = appState.route.params.get("domain");
      shareAI({
        appState, t, trigger: b, copy, download, current,
        results: filters && domain !== "tool" && domain !== "guidance"
          ? filtered() : [],
        prompt: current && current === appState.selected
          ? promptText(await loadResourceDetails(current)) : "",
      });
    } catch {
      notify(t("分享内容读取失败，请重试。", "Sharing failed. Try again."));
    }
    return;
  }
  if (b.matches(".appearance-trigger")) return cycleAppearance();
  if (b.hasAttribute("data-component-pick")) {
    listInput.flush();
    pickExample(b);
    return;
  }
  if (b.hasAttribute("data-retry-guidance-module")) return renderGuidance();
  if (b.hasAttribute("data-retry-info")) return location.reload();
  if (b.hasAttribute("data-retry-saved")) return render();
  if (b.hasAttribute("data-retry-descriptions")) return updateResults();
  if ((await handlePreviewAction(b)) || (await handleSourceAction(b))) return;
  if (b.hasAttribute("data-start-preview"))
    return liveCards.activate(b.closest(".asset-card"));
  if (b.dataset.cardPrompt) {
    const [type, id] = b.dataset.cardPrompt.split(":");
    const resource = findResource(id, type);
    if (resource)
      try {
        return copy(
          resourcePrompt(await loadResourceDetails(resource), appState.locale),
          b.closest(".asset-card")?.querySelector(".card-menu-trigger"),
        );
      } catch {
        notify(
          t("提示词读取失败，请重试。", "Could not load prompt. Please retry."),
        );
      }
    return;
  }
  if (b.matches("[data-copy-prompt], [data-copy-resource-prompt]") && appState.selected)
    try {
      return copy(promptText(await loadResourceDetails(appState.selected)));
    } catch {
      notify(
        t("提示词读取失败，请重试。", "Could not load prompt. Please retry."),
      );
      return;
    }
  if (b.hasAttribute("data-reload-viewer")) return location.reload();
  if (b.hasAttribute("data-close-viewer")) return closeViewer();
  if (b.dataset.save) return favoriteActions.toggle(b.dataset.save);
  if (b.hasAttribute("data-import-favorites")) {
    const input = element("#import-favorites");
    input.value = "";
    input.click();
    return;
  }
  if (b.dataset.tab === "code" || b.dataset.tab === "notes") {
    appState.tab = b.dataset.tab;
    const params = new URLSearchParams(appState.route.params);
    if (appState.tab === "code") params.set("tab", "code");
    else params.delete("tab");
    history.replaceState(
      history.state,
      "",
      href(appState.route.view, appState.route.id, Object.fromEntries(params)),
    );
    appState.route = parse();
    inspector();
    scalePreview();
    maybe(`[data-full-tab][data-tab="${appState.tab}"]`)?.focus();
    return;
  }
  if (b.dataset.pagePreview) {
    syncPage(b.dataset.pagePreview);
    if (innerWidth < 1024) toggleDetails(false);
    return;
  }
  if (b.hasAttribute("data-focus-prompt")) {
    toggleDetails(true);
    maybe(".prompt-disclosure")?.setAttribute("open", "");
    maybe("#prompt-scope")?.focus();
    maybe("#prompt-scope")?.scrollIntoView({ block: "center" });
    return;
  }
  if (b.dataset.neighbor) {
    const list = appState.originBrowse?.items?.length
      ? appState.originBrowse.items
          .map((k) => {
            const [type, id] = k.split(":");
            return findResource(id, type);
          })
          .filter((r) => r !== undefined)
      : appState.originBrowse
        ? (() => {
            return filtered(parseHash(appState.originBrowse.hash));
          })()
        : listedResources;
    const i = list.findIndex(
      (r) => key(r) === key(appState.detailResource || appState.selected || r),
    );
    const r =
      list[(i + Number(b.dataset.neighbor) + list.length) % list.length];
    if (r) openResource(r.id, r.type, true);
    return;
  }
  if (handleFilterAction(b)) return;
  if (b.hasAttribute("data-export-favorites"))
    return download(
      JSON.stringify(
        {
          format: "ui-design-atlas",
          version: 2,
          favorites: [...appState.favorites],
        },
        null,
        2,
      ),
      "design-atlas-favorites.json",
    );
  if (b.hasAttribute("data-search")) return openSearch();
  if (b.hasAttribute("data-close-search"))
    return element("#search-dialog").close();
  if (b.id === "fallback-close") element("#copy-fallback").close();
});
document.addEventListener("input", (e) => {
  if (!(e.target instanceof HTMLInputElement)) return;
  if (e.target.hasAttribute("data-constraint")) {
    element(".full-prompt").textContent = currentPrompt();
    return;
  }
  if (e.target.matches("[data-preview-setting]")) {
    if (!appState.selected) return;
    const field = e.target,
      value = Number(field.value);
    if (field.value === "" || !Number.isFinite(value) || !field.checkValidity())
      return;
    maybe("#case-preview")?.contentWindow?.postMessage(
      {
        type: "atlas:preview-settings",
        settings: { [field.dataset.previewSetting || "value"]: value },
      },
      location.origin,
    );
    field.dataset.appliedValue = String(value);
    appState.previewValues.set(appState.selected.id, value);
    const text = maybe(".inline-prompt, .full-prompt");
    if (text) text.textContent = currentPrompt();
    return;
  }

  if (isComposing(e)) return;
  if (
    e.target.matches("#filters [name=q]")
  ) {
    appState.limit = 24;
    listInput.schedule();
  }
  if (e.target.id === "quick-search") searchResults();
});
document.addEventListener("change", async (e) => {
  if (
    !(e.target instanceof HTMLInputElement) &&
    !(e.target instanceof HTMLSelectElement)
  )
    return;
  if (e.target.matches("[data-locale]")) {
    const triggerId = e.target.dataset.shellField || e.target.id;
    if (e.target.value !== "en" && e.target.value !== "zh-CN") return;
    appState.locale = e.target.value;
    try {
      localStorage.setItem("atlas-language", appState.locale);
    } catch {}
    const p = parse();
    p.params.set("lang", appState.locale);
    history.replaceState(
      history.state,
      "",
      "#" + p.view + (p.id ? "/" + p.id : "") + "?" + p.params,
    );
    render();
    requestAnimationFrame(() =>
      document.getElementById(triggerId)?.focus({ preventScroll: true }),
    );
  }
  if (
    e.target.closest("#filters") &&
    e.target.matches("select, input[type=checkbox]")
  ) {
    listInput.cancel();
    appState.limit = 24;
    updateResults(true);
  }
  if ((e.target.dataset.shellField || e.target.id) === "preview-page")
    syncPage(e.target.value);
  if ((e.target.dataset.shellField || e.target.id) === "code-file")
    element("#code-text").textContent = appState.currentFiles[e.target.value];
  if ((e.target.dataset.shellField || e.target.id) === "prompt-scope")
    element(".full-prompt").textContent = currentPrompt();
  if (
    e.target instanceof HTMLInputElement &&
    e.target.id === "import-favorites"
  ) {
    await favoriteActions.importFile(e.target);
    maybe("[data-import-favorites]")?.focus({ preventScroll: true });
  }
});
window.addEventListener("message", (e) => {
  const f = maybe("#case-preview");
  if (
    !appState.selected ||
    e.origin !== location.origin ||
    e.source !== f?.contentWindow
  )
    return;
  if (
    ["atlas:inline-ready", "atlas:inline-error"].includes(e.data?.type) &&
    e.data.resourceId === appState.selected.id
  ) {
    previewLoadState(e.data.type === "atlas:inline-ready" ? "ready" : "error");
    return;
  }
  if (
    e.data?.type === "atlas:escape" &&
    e.data.resourceId === appState.selected.id
  )
    return closeViewer();
  if (
    e.data?.type === "atlas:resource-state" &&
    e.data.resourceId === appState.selected.id
  ) {
    acceptPreviewTheme(e.data.theme);
    return;
  }
  if (
    e.data?.type !== "atlas:preview-state" ||
    e.data.caseId !== appState.selected.caseId
  )
    return;
  acceptPreviewTheme(e.data.theme);
  if (appState.selected.type === "component") return;
  const c = getCase(appState.selected.caseId);
  previewLoadState("ready");
  const p = c?.pages.find((p) =>
    e.data.page ? p.key === e.data.page : p.path && p.path === e.data.path,
  );
  if (p && p.id !== appState.selected.id) {
    appState.selected = findResource(p.id, "page") || null;
    updateContext();
  }
});

document.addEventListener("keydown", (e) => {
  if (!(e.target instanceof HTMLElement)) return;
  if (isComposing(e)) return;
  if (e.key === "Escape") {
    const menu = e.target.closest(nativeMenus);
    if (menu instanceof HTMLDetailsElement) {
      menu.open = false;
      menu.querySelector("summary")?.focus({ preventScroll: true });
      return;
    }
  }
  handleSearchKeys(e);
  if (
    e.key === "Escape" &&
    e.target.closest(".classification-facet, [data-classification]")
  ) {
    const toggle = maybe('[data-classification][aria-expanded="true"]');
    toggle?.click();
    toggle?.focus();
  }
  if (
    e.key === "/" &&
    !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
    !maybe("dialog[open]")
  ) {
    e.preventDefault();
    maybe("[name=q]")?.focus();
  }
  if (
    e.key === "Escape" &&
    !fullscreen.active() &&
    !e.defaultPrevented &&
    !e.target.closest(".atlas-select-content, .atlas-menu-content") &&
    appState.selected &&
    !maybe("#asset-dialog[open]") &&
    !maybe("dialog[open]")
  )
    appState.route.params.get("panel") === "details"
      ? toggleDetails(false)
      : closeViewer();
  if (
    e.target.matches("[role=tab]") &&
    ["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)
  ) {
    e.preventDefault();
    const tabs = [...all("[role=tab]", e.target.parentElement || document)],
      i = tabs.indexOf(e.target),
      n =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? tabs.length - 1
            : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) %
              tabs.length;
    tabs[n].click();
    maybe(`[data-full-tab][data-tab="${appState.tab}"]`)?.focus();
  }
});
const dialog = document.createElement("dialog");
dialog.id = "asset-dialog";
dialog.setAttribute("aria-label", "UI preview / UI 预览");
document.body.append(dialog);
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeViewer();
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) closeViewer();
});

window.addEventListener("hashchange", navigationChanged);
window.addEventListener("popstate", navigationChanged);
window.addEventListener("resize", () => {
  syncDetailsPanel();
  scalePreview();
});
window.addEventListener("fullscreenchange", fullscreen.sync);
window.addEventListener("storage", favoriteActions.receive);
document.addEventListener(
  "cancel",
  (event) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.id === "import-favorites"
    )
      maybe("[data-import-favorites]")?.focus({ preventScroll: true });
  },
  true,
);
appState.previewResizeObserver = new ResizeObserver(scalePreview);
// A stale page at a CDN edge may still name a previous build's WebP.
// Retry the stable PNG once, including when the browser cannot decode WebP.
document.addEventListener("error", ({ target }) => {
  if (!(target instanceof HTMLImageElement) || !target.dataset.coverVersion) return;
  delete target.dataset.coverVersion;
  loadCover(target, shellTheme());
}, true);
render();
// Read the initial scroll position after the whole view has been built.
requestAnimationFrame(syncNavigation);

// The native controls already work. Give the leading preview and any visible
// poster group a head start, sharing a single deadline even if either stalls.
function scheduleControls() {
  // Shared trials and restored searches may open far from the first cards.
  const simple = [...appState.route.params.keys()].every((key) => key === "lang" || key === "library");
  const stage = simple && !history.state?.browse?.scroll
    ? document.querySelector(
        `.component-rows > li:nth-child(-n+${eagerCoverCount}) [data-direct] .component-trial-stage`,
      )
    : null;
  const deadline = stage ? setTimeout(enhance, 700) : undefined;
  let started = false;
  /** @param {Event} event */
  function onLoad(event) {
    if (event.target instanceof HTMLIFrameElement)
      void coverPackReady.then(enhance, enhance);
  }
  function enhance() {
    if (started) return;
    started = true;
    clearTimeout(deadline);
    stage?.removeEventListener("load", onLoad, true);
    void import("./shell/controls.tsx").catch((error) => {
      console.warn("Atlas is using native controls.", error);
    });
  }
  if (stage) stage.addEventListener("load", onLoad, true);
  else enhance();
}
scheduleControls();

window.addEventListener("atlas:shell-theme", () => {
  liveCards.configure();
  const active = [...all("img[data-cover]")].filter((img) => !img.hasAttribute("data-deferred"));
  loadCovers(active, shellTheme());
  if (!appState.selected) return;
  const nextTheme = shellTheme();
  // Same-color mode changes do not produce an iframe acknowledgement.
  // Do not leave a pending target that would reject the next native choice.
  if (appState.theme !== nextTheme) appState.viewerThemeTarget = nextTheme;
  appState.theme = nextTheme;
  sendPreviewTheme();
  element("[data-preview-theme]").innerHTML = icon(
    appState.theme === "dark" ? "sun" : "moon",
  );
  updateThemeURL(true);
});
