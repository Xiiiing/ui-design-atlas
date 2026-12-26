// @ts-check
import { findResource, loadDescriptions, needsDescriptions } from "../catalog.js";
import { normalize } from "../search.js";
import { icon } from "../icons.js";
import { element, all } from "./dom.js";
import { escapeHTML as esc } from "./html.js";
import { searchContent } from "./content-search.js";
import { isComposing } from "./input.js";
import { wallRows } from "./wall-items.js";

/** @typedef {Pick<import("./types").BaseDependencies, "l"|"t"|"href">} Options */
/** @param {Options} options @param {Set<string>} favorites */
export function renderWall({ l, t, href }, favorites) {
  return wallRows
    .map(
      (row, i) =>
        `<ul class="wall-row" role="list" style="--row:${i}">${row
          .map((slug, n) => {
            const id = "galaxy-" + slug;
            const item = findResource(id, "component");
            if (!item) return "";
            const name = esc(l(item.name));
            const saved = favorites.has("component:" + id);
            return `<li data-poster="${id}" style="--index:${n}">
      <a class="wall-demo" href="${href("library", "", { library: "galaxy", demo: id })}" aria-label="${name}">
        <span class="wall-poster"></span>
      </a>
      <div class="wall-tools">
        <span>@${esc(item.author || "Uiverse")}</span>
        <button data-save="component:${id}" class="${saved ? "saved" : ""}" aria-pressed="${saved}" aria-label="${t("收藏", "Save")} ${name}">${icon("bookmark")}</button>
        <a href="${href("component", id, { tab: "code" })}" aria-label="${t("查看源码", "Source for")} ${name}">${icon("code-xml")}</a>
      </div>
    </li>`;
          })
          .join("")}</ul>`,
    )
    .join("");
}

/** @param {HTMLElement} main @param {MediaQueryList} motion @param {AbortSignal} signal @param {Options & {shellTheme:()=>import("./types").Theme}} options */
export function mountWall(main, motion, signal, { t, l, href, shellTheme }) {
  const wall = element(".home-trials", main);
  const toggle = element("[data-wall-toggle]", main);
  let visible = false;
  let paused = false;
  let pending = 0;
  /** @type {HTMLIFrameElement|undefined} */
  let preview;
  function clear() {
    clearTimeout(pending);
    preview?.remove();
    preview = undefined;
  }
  function syncPreview() {
    preview?.contentWindow?.postMessage(
      { type: "atlas:preview-config", theme: shellTheme(), locale: "en" },
      location.origin,
    );
  }
  window.addEventListener("atlas:shell-theme", syncPreview, { signal });
  function update() {
    const running = visible && !document.hidden && motion.matches && !paused;
    wall.toggleAttribute("data-running", running);
    toggle.setAttribute(
      "aria-label",
      paused
        ? t("播放组件墙", "Play gallery")
        : t("暂停组件墙", "Pause gallery"),
    );
    toggle.innerHTML = paused
      ? icon("play")
      : '<span class="home-hero-pause"></span>';
    if (!running) clear();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  observer.observe(wall);
  toggle.addEventListener("click", () => {
    paused = !paused;
    update();
  });
  document.addEventListener("visibilitychange", update, { signal });
  motion.addEventListener("change", update, { signal });
  signal.addEventListener(
    "abort",
    () => {
      clear();
      observer.disconnect();
    },
    { once: true },
  );
  update();
  for (const card of all(".wall-row li", wall)) {
    const demo = element(".wall-demo", card);
    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" || !wall.hasAttribute("data-running"))
        return;
      clear();
      pending = window.setTimeout(() => {
        const item = findResource(card.dataset.poster || "", "component");
        if (!item?.preview.url) return;
        const frame = document.createElement("iframe");
        preview = frame;
        frame.tabIndex = -1;
        frame.inert = true;
        frame.setAttribute("aria-hidden", "true");
        frame.title = l(item.name);
        frame.style.setProperty(
          "--fit",
          String(Math.min(demo.clientWidth / 380, demo.clientHeight / 244)),
        );
        frame.onload = () => {
          if (preview !== frame) return;
          syncPreview();
          frame.classList.add("ready");
        };
        frame.src = item.preview.url + "?lang=en&wall=1&theme=" + shellTheme();
        demo.append(frame);
      }, 180);
    });
    card.addEventListener("pointerleave", clear);
    card.addEventListener("focusin", (event) => {
      if (
        event.target instanceof Element &&
        event.target.matches(":focus-visible")
      )
        card.scrollIntoView({
          block: "nearest",
          inline: "center",
          behavior: "instant",
        });
    });
  }

  const input = element(".home-search input", main);
  const results = element(".home-matches", main);
  if (!(input instanceof HTMLInputElement)) return;
  let lastQuery = "";
  /** @type {ReturnType<typeof searchContent>} */
  let matches = [];
  async function suggest() {
    if (!(input instanceof HTMLInputElement)) return;
    const query = input.value.trim();
    if (query && needsDescriptions()) {
      try {
        await loadDescriptions();
      } catch {
        if (input.value.trim() === query) {
          results.textContent = t("搜索数据读取失败，请重试。", "Search data could not be loaded. Retry.");
          results.hidden = false;
        }
        return;
      }
      if (signal.aborted || input.value.trim() !== query ||
          isComposing({ target: input }) || !input.matches(":focus")) return;
    }
    if (query === lastQuery) {
      results.hidden = !matches.length;
      return;
    }
    lastQuery = query;
    matches = query ? searchContent(query) : [];
    const hits = matches.slice(0, 5);
    results.hidden = !hits.length;
    results.innerHTML = hits
      .map((hit) => {
        const label =
          hit.domain === "tool"
            ? t("资源", "Tool")
            : hit.domain === "guidance"
              ? "kind" in hit.item && hit.item.kind === "prompt"
                ? t("提示词", "Prompt")
                : t("设计指导", "Guidance")
              : hit.view === "component"
                ? t("组件", "Component")
                : t("界面", "Design");
        return `<a href="${href(hit.view, hit.id)}"><span>${esc(l(hit.name))}</span><small>${label}</small></a>`;
      })
      .join("");
  }
  input.addEventListener("input", (event) => {
    if (!isComposing(event)) suggest();
  });
  input.addEventListener("compositionstart", () => {
    results.hidden = true;
  });
  input.addEventListener("compositionend", suggest);
  input.addEventListener("focus", suggest);
  const form = element(".home-search", main);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isComposing({ target: input })) return;
    const value = input.value.trim();
    if (value && needsDescriptions()) {
      try {
        await loadDescriptions();
      } catch {
        if (!signal.aborted && input.value.trim() === value)
          location.hash = href("library", "", { q: value });
        return;
      }
      if (signal.aborted || input.value.trim() !== value) return;
    }
    void suggest();
    const q = lastQuery;
    const first = matches[0];
    const phrase = normalize(q);
    /** @param {typeof first} hit */
    const exact = (hit) =>
      Object.values(hit.name).some((name) => normalize(name) === phrase);
    // Full names rank first. Keep ambiguous names in the library.
    const exactComponent =
      first?.view === "component" && exact(first) && !(matches[1] && exact(matches[1]));
    location.hash =
      first && (exactComponent || !matches.some((hit) => hit.view === "component"))
        ? href(first.view, first.id)
        : href("library", "", q ? { q } : {});
  });
  form.addEventListener("focusout", (e) => {
    if (!(e.relatedTarget instanceof Node && form.contains(e.relatedTarget)))
      results.hidden = true;
  });
  form.addEventListener("keydown", (e) => {
    if (isComposing(e) || results.hidden) return;
    if (e.key === "Escape") {
      input.focus();
      results.hidden = true;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const choices = [input, ...all("a", results)];
    const index = choices.findIndex((node) => node === document.activeElement);
    choices[
      (index + (e.key === "ArrowDown" ? 1 : -1) + choices.length) %
        choices.length
    ].focus();
  });
}
