// @ts-check
import { all, maybe } from "./dom.js";
import { key } from "./resource-views.js";
import { findResource } from "../catalog.js";
import { designScope } from "./library-classification.js";
import { parse } from "./navigation.js";
import {
  browseScroll,
  scrollBrowseTo,
  replaceShellHTML,
} from "../shell/host.ts";

/** @param {Parameters<typeof import("./viewer").createViewer>[0]} dependencies */
export function createLazyViewer(dependencies) {
  const { appState, href, render, main, t, shellTheme } = dependencies;
  /** @type {ReturnType<typeof import("./viewer").createViewer>|undefined} */
  let viewer;
  /** @type {Promise<ReturnType<typeof import("./viewer").createViewer>>|undefined} */
  let pending;
  let serial = 0;

  function load() {
    pending ||= import("./viewer.js")
      .then(({ createViewer }) => (viewer = createViewer(dependencies)))
      .catch((error) => {
        pending = undefined;
        throw error;
      });
    return pending;
  }

  /** @param {import("./types").Resource} resource */
  async function showViewer(resource) {
    const request = ++serial;
    const url = location.href;
    if (viewer) {
      viewer.showViewer(resource);
      return;
    }
    replaceShellHTML(
      main,
      `<p role="status">${t("正在加载体验…", "Loading experience…")}</p>`,
    );
    try {
      const loaded = await load();
      if (request === serial && location.href === url) {
        if (!appState.route.params.has("theme")) appState.theme = shellTheme();
        loaded.showViewer(resource);
      }
    } catch {
      if (request === serial && location.href === url) {
        document.body.classList.remove("is-experience");
        const footer = maybe("#footer");
        if (footer) footer.hidden = false;
        replaceShellHTML(
          main,
          `<p role="alert">${t("体验工具加载失败，请重新加载页面重试。", "The viewer could not be loaded. Reload the page to retry.")}</p><button class="button" data-reload-viewer>${t("重新加载页面", "Reload page")}</button>`,
        );
      }
    }
  }

  /** @param {string} id @param {string} type @param {{page?:string;focus?:string;tab?:string;size?:string}} [workflow] */
  function openResource(id, type, replace = false, details = false, workflow) {
    const r = findResource(id, type);
    if (!r) return;
    if (!appState.selected) {
      const exhibition = maybe("[data-exhibit-resources]")?.dataset.exhibitResources;
      appState.theme = shellTheme();
      appState.originBrowse = {
        hash: location.hash || href(appState.route.view),
        scroll: browseScroll(),
        limit: appState.limit,
        focus: key(r),
        workflowFocus: workflow?.focus,
        focusSelector: entrySelector(workflow?.tab, workflow?.page),
        items: exhibition
          ? exhibition.split(" ")
          : workflow?.focus
            ? [...new Set([...all("[data-workflow-link]")].map((el) => el.dataset.open || ""))]
            : [...all(".asset-card")].map((el) => el.dataset.resource || ""),
      };
      history.replaceState(
        { ...history.state, browse: appState.originBrowse },
        "",
        location.href,
      );
    }
    const depth = history.state?.resourceDepth || 0;
    const state = {
      background: appState.originBrowse,
      resourceDepth: replace ? Math.max(1, depth) : depth + 1,
    };
    const url = href(r.type, r.id, {
      ...(details ? { panel: "details" } : {}),
      ...(workflow?.page ? { page: workflow.page } : {}),
      ...(workflow?.tab === "code" ? { tab: "code" } : {}),
      ...(workflow?.size === "phone" ? { size: "phone" } : {}),
    });
    history[replace ? "replaceState" : "pushState"](state, "", url);
    appState.route = parse();
    render();
    scrollBrowseTo(0);
  }

  /** @param {string} [tab] @param {string} [page] */
  function entrySelector(tab, page) {
    if (tab === "code") return "[data-viewer-tab]:not([hidden])";
    if (page) return `[data-case-page="${CSS.escape(page)}"]`;
    const entry = document.activeElement;
    if (entry?.closest(".asset-actions")) return ".card-menu-trigger";
    if (entry?.closest(".asset-caption")) return ".asset-caption [data-open]";
    return "[data-open]:not([hidden])";
  }

  function closeViewer() {
    if (appState.originBrowse && history.state?.resourceDepth) {
      history.go(-history.state.resourceDepth);
      return;
    }
    const resource = appState.selected;
    const platform = resource?.platformIds?.length === 1 ? resource.platformIds[0] : "";
    const gallery = resource && designScope(resource) ? "designs" : "library";
    location.hash = href(gallery, "", platform ? { platform } : {}).slice(1);
  }

  return {
    fullscreen: {
      sync: () => viewer?.fullscreen.sync(),
      active: () => viewer?.fullscreen.active() ?? false,
      reset: () => viewer?.fullscreen.reset(),
    },
    /** @param {HTMLButtonElement} button */
    handlePreviewAction: (button) => viewer?.handlePreviewAction(button),
    /** @param {HTMLButtonElement} button */
    handleSourceAction: (button) => viewer?.handleSourceAction(button),
    showViewer,
    openResource,
    closeViewer,
    inspector: () => viewer?.inspector(),
    /** @param {import("./types").Resource} resource */
    loadViewerDetails: async (resource) => {
      await viewer?.loadViewerDetails(resource);
    },
    /** @param {import("./types").Resource} resource @param {string} [scope] */
    promptText: (resource, scope) => viewer?.promptText(resource, scope) || "",
    /** @param {"loading"|"error"|"ready"} state */
    previewLoadState: (state) => viewer?.previewLoadState(state),
    beginPreviewLoad: () => viewer?.beginPreviewLoad(),
    /** @param {boolean} [focus] */
    syncDetailsPanel: (focus) => viewer?.syncDetailsPanel(focus),
    /** @param {boolean} [open] */
    toggleDetails: (open) => viewer?.toggleDetails(open),
    scalePreview: () => viewer?.scalePreview(),
    currentPrompt: () => viewer?.currentPrompt() || "",
    /** @param {string} id */
    syncPage: (id) => viewer?.syncPage(id),
    updateContext: () => viewer?.updateContext(),
    sendPreviewTheme: () => viewer?.sendPreviewTheme(),
    /** @param {unknown} value */
    acceptPreviewTheme: (value) => viewer?.acceptPreviewTheme(value),
    /** @param {boolean} [follow] */
    updateThemeURL: (follow) => viewer?.updateThemeURL(follow),
  };
}
