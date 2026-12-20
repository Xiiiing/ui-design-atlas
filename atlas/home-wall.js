// @ts-check
import { findResource } from "../catalog.js";
import { icon } from "../icons.js";
import { element, all } from "./dom.js";
import { escapeHTML as esc } from "./html.js";
import { searchContent } from "./content-search.js";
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

/** @param {HTMLElement} main @param {MediaQueryList} motion @param {AbortSignal} signal @param {Options} options */
export function mountWall(main, motion, signal, { t, l, href }) {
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
        frame.onload = () => frame.classList.add("ready");
        frame.src = item.preview.url + "?lang=en&theme=dark&wall=1";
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
  function suggest() {
    if (!(input instanceof HTMLInputElement)) return;
    const query = input.value.trim();
    const hits = query ? searchContent(query).slice(0, 5) : [];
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
  input.addEventListener("input", suggest);
  input.addEventListener("focus", suggest);
  const form = element(".home-search", main);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!(input instanceof HTMLInputElement)) return;
    const q = input.value.trim();
    const hits = q ? searchContent(q) : [];
    const first = hits[0];
    location.hash =
      first && !hits.some((hit) => hit.view === "component")
        ? href(first.view, first.id)
        : href("library", "", q ? { q } : {});
  });
  form.addEventListener("focusout", (e) => {
    if (!(e.relatedTarget instanceof Node && form.contains(e.relatedTarget)))
      results.hidden = true;
  });
  form.addEventListener("keydown", (e) => {
    if (e.isComposing || results.hidden) return;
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
