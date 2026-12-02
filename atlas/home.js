// @ts-check
import { findResource, getCase } from "../catalog.js";
import { icon } from "../icons.js";
import { all, element } from "./dom.js";
import { escapeHTML as esc } from "./html.js";
import { componentPurpose, componentPurposes } from "./library-classification.js";
import { coverURL, key } from "./resource-views.js";

const featuredSystems = [
  ["shadcn-admin", "blue"],
  ["orbit", "lilac"],
  ["screenbench-pureai", "violet"],
  ["bloom", "green"],
  ["forma", "amber"],
  ["folio", "rose"],
];

/** @param {import("./types").Resource} resource @param {string} color */
function exhibitItem(resource, color) {
  const pages = (resource.pages || []).flatMap(({ id, key }) => {
    const page = findResource(id, "page");
    return page
      ? [{ key, name: page.name, cover: page.cover, preview: page.preview }]
      : [];
  });
  return {
    resource,
    color,
    pages: pages.length
      ? pages
      : [
          {
            key: resource.key || resource.id,
            name: resource.name,
            cover: resource.cover,
            preview: resource.preview,
          },
        ],
  };
}
const defaultSystem = "screenbench-pureai";
const featuredComponents = [
  "atlas-pattern-cta",
  "atlas-pattern-footer",
  "atlas-pattern-gradient",
];

/** @param {number} index @param {number} count */
const wrap = (index, count) => ((index % count) + count) % count;

/**
 * @param {HTMLElement} main
 * @param {Pick<import("./types").BaseDependencies, "t"|"l"|"href"> & {
 *   shellTheme:()=>import("./types").Theme;
 *   params:URLSearchParams;
 *   updateLocation:(params:URLSearchParams)=>void;
 *   items?:import("./types").Resource[];
 * }} options
 */
export function mountHome(
  main,
  { t, l, href, shellTheme, params, updateLocation, items },
) {
  const systems = items
    ? items.map((resource) =>
        exhibitItem(
          resource,
          featuredSystems.find(([id]) => id === resource.id)?.[1] || "blue",
        ),
      )
    : featuredSystems.flatMap(([id, color]) => {
        const resource = getCase(id);
        return resource ? [exhibitItem(resource, color)] : [];
      });
  /** @param {typeof systems[number]} system */
  const title = (system) =>
    system.resource.type === "case"
      ? l(system.resource.name).split(" · ")[0]
      : l(system.resource.name);
  /** @param {string|null} id */
  const systemIndex = (id) =>
    systems.findIndex(({ resource }) => resource.id === id);
  const requested = systemIndex(params.get("system"));
  const platform = items && params.get("platform");
  const preferred =
    platform === "web"
      ? "bloom"
      : platform === "desktop"
        ? "shadcn-admin"
        : defaultSystem;
  let active = requested;
  if (active < 0) active = Math.max(0, systemIndex(preferred));
  let inspected =
    requested >= 0
      ? params.get("inspect") === "1"
      : items?.length === 1 ||
        Boolean(platform && systems[active].resource.type === "case");
  let screen = inspected
    ? Math.max(
        0,
        systems[active].pages.findIndex(
          (page) => page.key === params.get("screen"),
        ),
      )
    : 0;
  const componentCards = items
    ? ""
    : featuredComponents.flatMap((id) => {
        const resource = findResource(id, "component");
        if (!resource) return [];
        const purpose = componentPurpose(resource);
        return `<li><a href="${href("library", "", { purpose, demo: id })}">
          <img data-cover="${esc(resource.cover)}" src="${esc(coverURL(resource.cover, shellTheme()))}" width="${resource.preview.width}" height="${resource.preview.height}" alt="" loading="lazy" decoding="async">
          <span class="home-component-caption"><span><small>${t(...componentPurposes[purpose])}</small><strong>${esc(l(resource.name))}</strong></span>${icon("arrow-up-right")}</span>
        </a></li>`;
      }).join("");
  const introduction = items ? "" : `<header class="home-hero">
      <div class="home-hero-art" aria-hidden="true"></div>
      <div class="home-hero-content">
        <h1>${t("<span>好界面，</span><span>值得拆开看。</span>", "Good interfaces are worth opening up.")}</h1>
        <p>${t("从完整案例到可试用的组件，找到下一次设计的参考。", "Explore complete products and try the components behind your next interface.")}</p>
        <div class="home-hero-actions">
          <button type="button" data-home-browse>${t("浏览精选案例", "Browse featured cases")} ${icon("arrow-down")}</button>
          <a href="${href("library")}">${t("进入组件库", "Explore components")} ${icon("arrow-up-right")}</a>
        </div>
      </div>
    </header>
    <section class="home-collection home-case-index" aria-labelledby="home-cases-title">
      <header>
        <h2 id="home-cases-title" tabindex="-1">${t("精选案例", "Featured cases")}</h2>
        <a href="${href("designs")}">${t("浏览全部界面", "View all interfaces")} ${icon("arrow-up-right")}</a>
      </header>
      <ul>${systems.map((system) => {
        const [page] = system.pages;
        const portrait = page.preview.height > page.preview.width;
        return `<li><a href="${href("home", "", { system: system.resource.id })}">
          <span class="home-case-cover" data-portrait="${portrait}">
            ${system.pages.slice(0, portrait ? 3 : 1).map((screen) => `<img data-cover="${esc(screen.cover)}" src="${esc(coverURL(screen.cover, shellTheme()))}" width="${screen.preview.width}" height="${screen.preview.height}" alt="" loading="lazy" decoding="async">`).join("")}
          </span>
          <span class="home-component-caption"><strong>${esc(title(system))}</strong>${icon("arrow-up-right")}</span>
        </a></li>`;
      }).join("")}</ul>
    </section>`;
  main.innerHTML = `${introduction}<section class="exhibit${items ? " exhibit-designs" : ""}" data-exhibit-resources="${systems.map(({ resource }) => key(resource)).join(" ")}" aria-label="${t("界面展台", "Interface exhibition")}"${!items && requested < 0 ? " hidden" : ""}>
    <div class="exhibit-gallery">
      <div class="exhibit-stage" data-exhibit-stage>
        ${items ? "" : '<img class="exhibit-atmosphere" alt="" aria-hidden="true" loading="lazy" draggable="false">'}
        <ul class="exhibit-lineup" aria-label="${items ? t("界面预览", "Interface previews") : t("精选案例", "Featured systems")}">
          ${systems
            .map((system, index) => {
              const { pages } = system;
              const page = pages[0];
              const portrait = page.preview.height > page.preview.width;
              const secondary = !items && portrait ? pages.slice(1, 3) : [];
              return `<li class="exhibit-slide" data-exhibit-slide="${index}" data-design-resource="${key(system.resource)}" inert>
              <button class="exhibit-device" type="button" data-exhibit-pick="${index}" data-form="${portrait ? "phone" : "window"}" aria-label="${esc(t("查看 ", "Inspect ") + title(system))}" draggable="false">
                <span class="exhibit-device-frame">
                  <img data-cover="${esc(page.cover)}" src="${esc(coverURL(page.cover, shellTheme()))}" width="${page.preview.width}" height="${page.preview.height}" ${index === active && (items || requested >= 0) ? 'fetchpriority="high"' : 'loading="lazy"'} alt="" draggable="false">
                </span>
              </button>
              ${secondary.map((entry) => `<img class="exhibit-side" data-cover="${esc(entry.cover)}" src="${esc(coverURL(entry.cover, shellTheme()))}" width="${entry.preview.width}" height="${entry.preview.height}" loading="lazy" decoding="async" alt="" draggable="false">`).join("")}
            </li>`;
            })
            .join("")}
        </ul>
        <div class="exhibit-inspection" hidden>
          <button type="button" class="exhibit-back" data-exhibit-back>${icon("chevron-left")} ${items ? t("返回浏览", "Back to browse") : t("全部案例", "All systems")}</button>
          <h2 data-exhibit-title></h2>
          <p data-exhibit-screen-name aria-live="polite"></p>
        </div>
      </div>
      <div class="exhibit-controls">
        <div class="exhibit-selector">
          <button type="button" data-exhibit-step="-1" aria-controls="exhibit-options">${icon("chevron-left")}</button>
          <p class="exhibit-current" data-exhibit-current aria-live="polite"></p>
          <button type="button" data-exhibit-step="1" aria-controls="exhibit-options">${icon("chevron-right")}</button>
        </div>
        <div id="exhibit-options" class="exhibit-options" role="group"></div>
        <a class="exhibit-open" data-exhibit-open data-workflow-link="${items ? "design-exhibit" : "home-case"}"><span></span> ${icon("arrow-up-right")}</a>
      </div>
    </div>
  </section>${items ? "" : `<section class="home-collection home-components" aria-labelledby="home-components-title">
    <header>
      <h2 id="home-components-title">${t("精选组件", "Featured components")}</h2>
      <a href="${href("library")}">${t("浏览组件库", "Browse components")} ${icon("arrow-up-right")}</a>
    </header>
    <ul>${componentCards}</ul>
  </section>`}`;

  const root = element(".exhibit", main);
  const stage = element("[data-exhibit-stage]", root);
  const atmosphere = stage.querySelector("img.exhibit-atmosphere");
  const slides = [...all("[data-exhibit-slide]", stage)];
  /** @type {number[]} */
  const slidePositions = [];
  const inspection = element(".exhibit-inspection", root);
  const back = element("button[data-exhibit-back]", root);
  const options = element("#exhibit-options", root);
  const open = element("a[data-exhibit-open]", root);
  const current = element("[data-exhibit-current]", root);

  /** @param {number} [displacement] */
  function positionSlides(displacement = 0) {
    for (const [index, slide] of slides.entries()) {
      const delta =
        wrap(
          index - active + displacement + systems.length / 2,
          systems.length,
        ) -
        systems.length / 2;
      const distance = Math.abs(delta);
      const offset = items
        ? Math.sign(delta) * (distance - Math.max(0, distance - 1) * 0.23)
        : delta;
      slide.toggleAttribute(
        "data-wrap",
        Math.abs(delta - (slidePositions[index] ?? delta)) > systems.length / 2,
      );
      slidePositions[index] = delta;
      slide.style.setProperty("--slide-offset", String(offset));
      slide.style.setProperty("--slide-distance", String(distance));
      slide.style.setProperty(
        "--slide-tilt",
        `${Math.min(34, Math.max(-34, -delta * 26))}deg`,
      );
      slide.style.setProperty(
        "--slide-opacity",
        String(distance > 2.85 ? 0 : Math.min(1, 1 - (distance - 1.15) * 0.38)),
      );
      slide.style.zIndex = String(100 - Math.round(distance * 20));
    }
  }

  /** @param {string} [focus] */
  function sync(focus) {
    const { resource, color, pages } = systems[active];
    const page = pages[screen];
    if (
      atmosphere instanceof HTMLImageElement &&
      atmosphere.dataset.cover !== page.cover
    ) {
      atmosphere.dataset.cover = page.cover;
      atmosphere.src = coverURL(page.cover, shellTheme());
    }
    const choices = inspected
      ? pages.map((entry) => l(entry.name))
      : systems.map(title);
    const selection = inspected ? screen : active;
    root.dataset.mode = inspected ? "inspect" : "lineup";
    root.dataset.color = color;
    inspection.hidden = !inspected;
    element("[data-exhibit-title]", inspection).textContent = title(
      systems[active],
    );
    element("[data-exhibit-screen-name]", inspection).textContent =
      resource.type === "case" ? l(page.name) : "";
    current.textContent = inspected
      ? `${selection + 1} / ${choices.length}`
      : title(systems[active]);
    options.setAttribute(
      "aria-label",
      inspected
        ? t("案例页面", "Case screens")
        : items
          ? t("选择界面", "Select interface")
          : t("选择案例", "Select system"),
    );
    const choiceGroup = inspected ? resource.id : "lineup";
    if (options.dataset.group !== choiceGroup) {
      options.dataset.group = choiceGroup;
      options.innerHTML =
        choices.length > 6
          ? `<select data-exhibit-index aria-label="${t("选择界面", "Select interface")}">${choices.map((label, index) => `<option value="${index}">${esc(label)}</option>`).join("")}</select>`
          : choices
              .map(
                (label, index) =>
                  `<button type="button" data-exhibit-option="${index}">${esc(label)}</button>`,
              )
              .join("");
    }
    options.hidden = choices.length === 1;
    const indexSelect = options.querySelector("select");
    if (indexSelect) indexSelect.value = String(selection);
    for (const button of all("button[data-exhibit-option]", options))
      button.setAttribute(
        "aria-pressed",
        String(Number(button.dataset.exhibitOption) === selection),
      );
    const selectedOption = options.querySelector('button[aria-pressed="true"]');
    if (!items && selectedOption && options.scrollWidth > options.clientWidth) {
      const strip = options.getBoundingClientRect();
      const selected = selectedOption.getBoundingClientRect();
      options.scrollLeft +=
        Math.min(0, selected.left - strip.left) +
        Math.max(0, selected.right - strip.right);
    }
    for (const arrow of root.querySelectorAll("button[data-exhibit-step]")) {
      if (!(arrow instanceof HTMLButtonElement)) continue;
      arrow.disabled = choices.length === 1;
      arrow.setAttribute(
        "aria-label",
        arrow.dataset.exhibitStep === "-1"
          ? inspected
            ? t("上一屏", "Previous screen")
            : t("上一个案例", "Previous system")
          : inspected
            ? t("下一屏", "Next screen")
            : t("下一个案例", "Next system"),
      );
    }
    for (const [index, slide] of slides.entries()) {
      slide.toggleAttribute("data-active", index === active);
      slide.inert = inspected || (items
        ? Math.abs(
          wrap(index - active + systems.length / 2, systems.length) -
            systems.length / 2,
        ) > 2
        : index !== active);
      const button = element("button", slide);
      button.tabIndex = index === active ? 0 : -1;
      const image = element("img", slide);
      const cover =
        index === active && inspected
          ? page.cover
          : systems[index].pages[0].cover;
      if (image.dataset.cover !== cover) {
        image.dataset.cover = cover;
        image.src = coverURL(cover, shellTheme());
      }
    }
    const isCase = resource.type === "case";
    const label = isCase
      ? t("打开案例", "Open case")
      : t("打开体验", "Open experience");
    element("span", open).textContent = label;
    open.setAttribute(
      "href",
      href(resource.type, resource.id, isCase ? { page: page.key } : {}),
    );
    open.dataset.open = key(resource);
    if (isCase) open.dataset.casePage = page.key;
    else delete open.dataset.casePage;
    open.setAttribute(
      "aria-label",
      `${label} · ${title(systems[active])}${isCase ? " · " + l(page.name) : ""}`,
    );
    positionSlides();
    if (focus) element(focus, root).focus({ preventScroll: true });
  }

  /** @param {string} [focus] */
  function commit(focus) {
    const { resource, pages } = systems[active];
    const next = new URLSearchParams(params);
    next.set("system", resource.id);
    if (inspected) {
      next.set("inspect", "1");
      next.set("screen", pages[screen].key);
    } else {
      next.delete("inspect");
      next.delete("screen");
    }
    sync(focus);
    updateLocation(next);
  }

  /** @param {number} amount @param {string} [focus] */
  function step(amount, focus) {
    if ((inspected ? systems[active].pages.length : systems.length) === 1)
      return;
    if (inspected) screen = wrap(screen + amount, systems[active].pages.length);
    else {
      active = wrap(active + amount, systems.length);
      screen = 0;
    }
    commit(focus);
  }

  options.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLSelectElement)) return;
    const index = Number(event.target.value);
    if (inspected) screen = index;
    else {
      active = index;
      screen = 0;
    }
    commit();
  });

  root.addEventListener("click", (event) => {
    const button =
      event.target instanceof Element && event.target.closest("button");
    if (!button) return;
    const option = button.dataset.exhibitOption;
    if (button.dataset.exhibitPick !== undefined) {
      active = Number(button.dataset.exhibitPick);
      screen = 0;
      inspected = true;
      commit("[data-exhibit-back]");
    } else if (button === back) {
      inspected = false;
      screen = 0;
      commit(`[data-exhibit-pick="${active}"]`);
    } else if (option !== undefined) {
      if (inspected) screen = Number(option);
      else {
        active = Number(option);
        screen = 0;
      }
      commit();
    } else if (button.dataset.exhibitStep)
      step(Number(button.dataset.exhibitStep));
  });

  root.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLSelectElement) return;
    if (event.key === "Escape" && inspected) {
      event.preventDefault();
      back.click();
    } else if (["ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      const next = event.key === "ArrowRight" ? 1 : -1;
      const focus = options.contains(
        event.target instanceof Node ? event.target : null,
      )
        ? `[data-exhibit-option="${
            inspected
              ? wrap(screen + next, systems[active].pages.length)
              : wrap(active + next, systems.length)
          }"]`
        : !inspected && stage.contains(document.activeElement)
          ? `[data-exhibit-pick="${wrap(active + next, systems.length)}"]`
          : undefined;
      step(next, focus);
    }
  });

  /** @type {{pointer:number;x:number;y:number;horizontal:boolean}|undefined} */
  let drag;
  let suppressClick = false;
  stage.addEventListener("pointerdown", (event) => {
    suppressClick = false;
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      (event.target instanceof Element &&
        event.target.closest(".exhibit-inspection"))
    )
      return;
    drag = {
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      horizontal: false,
    };
  });
  stage.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(y) * 1.3) return;
      drag.horizontal = true;
      suppressClick = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
    }
    if (inspected) stage.style.setProperty("--inspect-drag", `${x * 0.18}px`);
    else
      positionSlides(
        x /
          (items ? Math.max(145, stage.clientWidth * 0.2) : stage.clientWidth),
      );
  });
  /** @param {PointerEvent} event */
  function endDrag(event) {
    if (!drag || drag.pointer !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const moved =
      drag.horizontal && Math.abs(x) >= 36 && event.type === "pointerup";
    drag = undefined;
    stage.classList.remove("is-dragging");
    stage.style.removeProperty("--inspect-drag");
    if (moved) {
      const count =
        inspected || !items
          ? 1
          : Math.max(
              1,
              Math.round(Math.abs(x) / Math.max(145, stage.clientWidth * 0.2)),
            );
      step(x < 0 ? count : -count);
    } else positionSlides();
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("lostpointercapture", (event) => {
    if (event.target === stage) endDrag(event);
  });
  stage.addEventListener("pointerleave", (event) => {
    if (!stage.hasPointerCapture(event.pointerId)) endDrag(event);
  });
  stage.addEventListener(
    "click",
    (event) => {
      if (suppressClick && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      suppressClick = false;
    },
    true,
  );

  sync();
  if (!items) {
    const hero = element(".home-hero", main);
    if (matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) {
      hero.addEventListener("pointermove", (event) => {
        const bounds = hero.getBoundingClientRect();
        hero.style.setProperty("--hero-drift-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 34}px`);
        hero.style.setProperty("--hero-drift-y", `${((event.clientY - bounds.top) / bounds.height - 0.5) * 26}px`);
      });
      hero.addEventListener("pointerleave", () => {
        hero.style.removeProperty("--hero-drift-x");
        hero.style.removeProperty("--hero-drift-y");
      });
    }
    const cases = element("#home-cases-title", main);
    element("[data-home-browse]", main).addEventListener("click", () => {
      cases.focus({ preventScroll: true });
      cases.scrollIntoView({ block: "start" });
    });
    if (requested >= 0 && !history.state?.browse) {
      root.scrollIntoView({ block: "start" });
      const entry = inspected ? back : element("[data-active] button", stage);
      entry.focus({ preventScroll: true });
    }
  }
}
