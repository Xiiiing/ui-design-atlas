// @ts-check
import { icon } from "../icons.js";
import { all, element, maybe } from "./dom.js";
import { mountHomeCarousel, phonePosition } from "./home-carousel.js";
import { escapeHTML as esc } from "./html.js";
import { coverURL } from "./resource-views.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {Pick<Resource, "name" | "cover" | "preview"> & {key:string}} Screen */
/** @typedef {{resource:Resource; pages:Screen[]}} System */
/** @typedef {Pick<import("./types").BaseDependencies, "t" | "l" | "href"> & {shellTheme:()=>import("./types").Theme}} HomeDependencies */
/** @type {Map<string, number>} */
const railOffsets = new Map();
const responsiveCases = ["bloom", "folio"];
const heroColors = {
  "screenbench-pureai": "94 128 181",
  bloom: "107 142 166",
  folio: "122 126 177",
};

/** @param {Screen} screen @param {import("./types").Theme} theme @param {boolean} [priority] */
function screenshot(screen, theme, priority = false) {
  return `<img data-cover="${esc(screen.cover)}" src="${esc(coverURL(screen.cover, theme))}" width="${screen.preview.width}" height="${screen.preview.height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" alt="" draggable="false">`;
}

/** @param {Screen} screen */
const isPortrait = ({ preview }) => preview.height > preview.width;

/** @param {System[]} systems @param {(system:System)=>string} title @param {HomeDependencies} deps */
export function renderHomeScenes(systems, title, { t, l, href, shellTheme }) {
  const theme = shellTheme();
  const phones = systems.filter((system) => system.pages.some(isPortrait));
  const phoneScreens = phones.flatMap((system) =>
    system.pages.filter(isPortrait).map((screen) => ({ system, screen, caption: l(screen.name) })),
  );
  const heroScreens = [
    ...phoneScreens.map((entry) => ({ ...entry, responsive: false })),
    ...responsiveCases.flatMap((id) => {
      const system = systems.find(({ resource }) => resource.id === id);
      const home = system?.pages.find((page) => page.key === "home");
      if (!system || !home) return [];
      return [{
        system,
        screen: { ...home, cover: `./assets/home/${id}-phone.png`, preview: { width: 375, height: 812 } },
        caption: l(home.name),
        responsive: true,
      }];
    }),
  ];
  const initial = Math.min(1, heroScreens.length - 1);

  /** @param {System} system @param {Screen} screen @param {string} origin @param {boolean} [responsive] */
  function caseLink(system, screen, origin, responsive = false) {
    const id = system.resource.id;
    return `href="${href("case", id, { page: screen.key, ...(responsive ? { size: "phone" } : {}) })}" data-open="case:${id}" data-case-page="${screen.key}" data-workflow-link="home-${origin}-${id}-${screen.key}"${responsive ? ' data-viewer-size="phone"' : ""}`;
  }

  /** @param {(typeof heroScreens)[number]} entry @param {number} index */
  function heroSlide({ system, screen, caption, responsive }, index) {
    const selected = index === initial;
    const position = phonePosition(index, initial, heroScreens.length);
    const label = t("打开界面：", "Open screen: ") + (responsive ? `${title(system)} · ${caption}` : caption);
    const hue = heroColors[/** @type {keyof typeof heroColors} */ (system.resource.id)] || heroColors["screenbench-pureai"];
    return `<a class="home-hero-device home-phone-frame" data-hero-slide data-position="${position}"
      data-caption="${esc(caption)}" data-case-title="${esc(title(system))}" data-hero-hue="${hue}"
      ${caseLink(system, screen, "feature", responsive)} aria-label="${esc(label)}"
      ${selected ? "" : 'tabindex="-1" aria-hidden="true"'} draggable="false">
      ${screenshot(screen, theme, selected)}
    </a>`;
  }

  /** @param {string} id @param {string} name @param {string} context @param {{system:System; screen:Screen; caption:string}[]} entries */
  function rail(id, name, context, entries) {
    if (!entries.length) return "";
    return `<section class="home-rail home-rail-${id}" data-home-rail="${id}"${id === "wide" ? ' data-home-panel="wide"' : ""} aria-labelledby="home-rail-title-${id}">
      <header class="home-rail-heading">
        <div><h3 id="home-rail-title-${id}" tabindex="-1">${name}</h3><p>${esc(context)}</p></div>
        <div class="home-rail-controls">
          <button type="button" data-home-rail-step="-1" aria-controls="home-rail-track-${id}" aria-label="${t("上一项", "Previous preview")}">${icon("chevron-left")}</button>
          <button type="button" data-home-rail-step="1" aria-controls="home-rail-track-${id}" aria-label="${t("下一项", "Next preview")}">${icon("chevron-right")}</button>
        </div>
      </header>
      <ul class="home-rail-track" id="home-rail-track-${id}" role="list" tabindex="0" aria-labelledby="home-rail-title-${id}">
        ${entries.map(({ system, screen, caption }) => `<li><a ${caseLink(system, screen, `rail-${id}`)} draggable="false">
          <span class="home-rail-media">${id === "phone"
            ? `<span class="home-phone-frame">${screenshot(screen, theme)}</span>`
            : screenshot(screen, theme)}</span>
          <span class="home-rail-caption"><strong>${esc(caption)}</strong>${icon("arrow-up-right")}</span>
        </a></li>`).join("")}
      </ul>
      <div class="home-rail-progress" aria-hidden="true"></div>
    </section>`;
  }

  return `<header class="home-hero" data-home-panel="intro">
    <div class="home-hero-art" aria-hidden="true"></div>
    <div class="home-hero-inner">
      <div class="home-hero-content">
        <h1 tabindex="-1">${t("界面设计图鉴", "Interface Design Atlas")}</h1>
        <p>${t("浏览真实产品流程，现场试用界面组件。", "Explore real product flows and try the components in place.")}</p>
        <div class="home-hero-actions">
          <button type="button" data-home-browse>${t("浏览精选案例", "Browse featured cases")} ${icon("arrow-down")}</button>
          <a href="${href("library")}">${t("进入组件库", "Explore components")} ${icon("arrow-up-right")}</a>
        </div>
      </div>
      ${heroScreens.length ? `<section class="home-hero-carousel" aria-label="${t("精选手机界面", "Featured mobile screens")}" aria-roledescription="${t("轮播", "carousel")}">
        <div class="home-hero-controls" ${heroScreens.length > 1 ? "" : "data-single-screen"}>
          <button type="button" data-hero-rotation data-play-label="${t("播放轮播", "Play carousel")}" data-pause-label="${t("暂停轮播", "Pause carousel")}" aria-label="${t("播放轮播", "Play carousel")}" aria-controls="home-hero-screens">
            <span class="home-hero-pause" aria-hidden="true"></span><span class="home-hero-play" aria-hidden="true">${icon("play")}</span>
          </button>
          <button type="button" data-hero-step="-1" aria-controls="home-hero-screens" aria-label="${t("上一个手机界面", "Previous mobile screen")}">${icon("chevron-left")}</button>
          <div class="home-hero-caption" aria-live="off" aria-atomic="true">
            <strong data-hero-caption>${esc(heroScreens[initial].caption)}</strong>
            <span data-hero-case>${esc(title(heroScreens[initial].system))}</span>
          </div>
          <button type="button" data-hero-step="1" aria-controls="home-hero-screens" aria-label="${t("下一个手机界面", "Next mobile screen")}">${icon("chevron-right")}</button>
        </div>
        <div id="home-hero-screens" class="home-hero-screens">
          ${heroScreens.map(heroSlide).join("")}
        </div>
        <div class="home-hero-pages" role="group" aria-label="${t("选择手机界面", "Choose a mobile screen")}">
          ${heroScreens.map(({ system, caption }, index) => `<button type="button" data-hero-index="${index}" aria-current="${index === initial}" aria-controls="home-hero-screens" aria-label="${esc(`${title(system)} · ${caption}`)}"></button>`).join("")}
        </div>
      </section>` : ""}
    </div>
  </header>
  <section class="home-case-index" aria-labelledby="home-cases-title">
    <div class="home-case-panel" data-home-panel="cases">
    <header class="home-cases-heading">
      <h2 id="home-cases-title" tabindex="-1">${t("精选案例", "Featured cases")}</h2>
      <a href="${href("designs")}">${t("浏览全部界面", "View all interfaces")} ${icon("arrow-up-right")}</a>
    </header>
    ${rail("phone", t("移动端", "Mobile"), phones.map(title).join(" · "), phoneScreens)}
    </div>
    ${rail("wide", t("网页与桌面端", "Web and desktop"), t("从产品首页到管理后台", "From landing pages to admin dashboards"), systems.flatMap((system) => {
      const screen = system.pages.find((page) => !isPortrait(page));
      return screen ? [{ system, screen, caption: title(system) }] : [];
    }))}
  </section>`;
}

/** @param {HTMLElement} main */
export function mountHomeScenes(main) {
  const canAnimate = matchMedia("(prefers-reduced-motion: no-preference)");
  const hero = element(".home-hero", main);
  const origin = history.state?.browse?.workflowFocus;
  const carousel = maybe(".home-hero-carousel", hero);
  if (carousel) mountHomeCarousel(carousel, canAnimate, origin);
  if (matchMedia("(pointer: fine)").matches) {
    carousel?.addEventListener("pointermove", (event) => {
      if (!canAnimate.matches || event.pointerType !== "mouse" || event.buttons) return;
      const bounds = carousel.getBoundingClientRect();
      hero.style.setProperty("--hero-drift-x", `${((event.clientX - bounds.left) / bounds.width - 0.5) * 20}px`);
    });
    carousel?.addEventListener("pointerleave", () => hero.style.removeProperty("--hero-drift-x"));
  }
  const cases = element("#home-cases-title", main);
  element("[data-home-browse]", main).addEventListener("click", () => {
    cases.focus({ preventScroll: true });
    const panel = cases.closest("[data-home-panel]");
    if (panel && main.hasAttribute("data-home-chapters"))
      panel.scrollIntoView({ block: "start", behavior: canAnimate.matches ? "smooth" : "instant" });
    else cases.scrollIntoView({ block: "start" });
  });

  for (const rail of all("[data-home-rail]", main)) {
    const id = rail.dataset.homeRail || "";
    const track = element(".home-rail-track", rail);
    const previous = /** @type {HTMLButtonElement} */ (element('[data-home-rail-step="-1"]', rail));
    const next = /** @type {HTMLButtonElement} */ (element('[data-home-rail-step="1"]', rail));
    const [first, second] = [...all("li", track)];
    const sync = () => {
      if (!track.isConnected) return;
      const maximum = track.scrollWidth - track.clientWidth;
      const position = track.scrollLeft;
      previous.disabled = position <= 1;
      next.disabled = position >= maximum - 1;
      rail.style.setProperty("--rail-progress", String(maximum > 1 ? Math.min(1, Math.max(0, position / maximum)) : 0));
      railOffsets.set(id, position);
    };
    track.scrollLeft = railOffsets.get(id) || 0;
    track.addEventListener("scroll", sync, { passive: true });
    const observer = new ResizeObserver(() => {
      if (rail.isConnected) sync();
      else observer.disconnect();
    });
    observer.observe(track);
    sync();

    /** @param {number} direction */
    const step = (direction) => {
      const stride = second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
      track.scrollBy({ left: direction * stride, behavior: canAnimate.matches ? "smooth" : "instant" });
    };
    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    track.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    });

    /** @type {{x:number; scroll:number; pointer:number}|null} */
    let drag = null;
    let dragged = false;
    track.addEventListener("pointerdown", (event) => {
      dragged = false;
      if (event.pointerType !== "mouse" || event.button !== 0 || track.scrollWidth <= track.clientWidth) return;
      drag = { x: event.clientX, scroll: track.scrollLeft, pointer: event.pointerId };
    });
    track.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      const distance = event.clientX - drag.x;
      if (!dragged && Math.abs(distance) < 8) return;
      if (!dragged) {
        dragged = true;
        track.classList.add("is-dragging");
        track.setPointerCapture(event.pointerId);
      }
      track.scrollLeft = drag.scroll - distance;
    });
    const endDrag = () => {
      track.classList.remove("is-dragging");
      drag = null;
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("lostpointercapture", endDrag);
    track.addEventListener("pointerleave", (event) => {
      if (!track.hasPointerCapture(event.pointerId)) endDrag();
    });
    track.addEventListener("click", (event) => {
      if (dragged && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      } else railOffsets.set(id, track.scrollLeft);
      dragged = false;
    }, true);
  }
  if (typeof origin !== "string" || !/^home-(rail|feature)-/.test(origin)) return;
  const link = maybe(`[data-workflow-link="${CSS.escape(origin)}"]`, main);
  if (!link) return;
  const track = link.closest(".home-rail-track");
  if (track) {
    const viewport = track.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    track.scrollLeft += Math.min(0, item.left - viewport.left) +
      Math.max(0, item.right - viewport.right);
  }
  link.focus({ preventScroll: true });
}
