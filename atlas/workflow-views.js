// @ts-check
import { findResource, getCase } from "../catalog.js";
import { icon } from "../icons.js";
import { coverURL, key } from "./resource-views.js";
import { escapeHTML as esc } from "./html.js";
import { platforms } from "./library-classification.js";

const workflows = {
  web: {
    id: "bloom",
    components: ["bloom-card", "bloom-dialog"],
  },
  desktop: {
    id: "shadcn-admin",
    components: [
      "shadcn-admin-sidebar",
      "shadcn-admin-task-table",
      "shadcn-admin-task-drawer",
    ],
  },
};

/** @param {HTMLElement} target @param {import("./types").BaseDependencies} dependencies @param {string} platform @param {import("./types").Theme} theme */
export function mountWorkflow(target, { href, l, t }, platform, theme) {
  const mobile = platform === "mobile";
  const workflow = workflows[/** @type {keyof typeof workflows} */ (platform)];
  const system = getCase(mobile ? "screenbench-pureai" : workflow?.id);
  if (!system) return;
  const screens = system.pages
    .slice(0, 4)
    .map((page) => {
      const resource = findResource(page.id, "page");
      if (!resource) return "";
      const name = esc(l(page.name));
      return `<li><a href="${href("case", system.id, { page: page.key })}" data-open="${key(system)}" data-case-page="${page.key}" data-workflow-link="${page.id}"${mobile ? ` aria-label="${name}"` : ""}><img data-cover="${esc(resource.cover)}" src="${coverURL(resource.cover, theme)}" alt="" width="${resource.preview.width}" height="${resource.preview.height}" loading="lazy" draggable="false">${mobile ? "" : `<span>${name}${icon("arrow-up-right")}</span>`}</a></li>`;
    })
    .join("");
  const title = esc(l(system.name));
  if (mobile) {
    target.innerHTML = `<section class="scenario-workflow workflow-phones" data-workflow="${system.id}" aria-labelledby="workflow-title">
      <div class="workflow-header"><h2 id="workflow-title">${title.split(" · ")[0]}</h2>
      <div class="phone-controls">
        <button class="icon-button" type="button" data-phone-step="-1" aria-label="${t("上一屏", "Previous screen")}" aria-controls="phone-screens">${icon("chevron-left")}</button>
        <button class="icon-button" type="button" data-phone-step="1" aria-label="${t("下一屏", "Next screen")}" aria-controls="phone-screens">${icon("chevron-right")}</button>
      </div></div>
      <ol id="phone-screens" class="workflow-screens phone-rail">${screens}</ol>
    </section>`;
    connectPhoneRail(target);
    return;
  }
  const components = workflow.components.map((id) =>
    findResource(id, "component"),
  );
  target.innerHTML = `<section class="scenario-workflow" data-workflow="${system.id}" aria-labelledby="workflow-title">
    <div class="workflow-header"><div>
      <p>${t(...platforms[platform])} · ${t("完整流程", "Example flow")}</p>
      <h2 id="workflow-title">${title}</h2>
      <p>${esc(l(system.description))}</p>
    </div><a class="button" href="${href("case", system.id)}" data-open="${key(system)}" data-workflow-link="${system.id}">${t("体验完整案例", "Open full example")} ${icon("arrow-up-right")}</a></div>
    <ol class="workflow-screens">${screens}</ol>
    <div class="workflow-components"><h3>${t("案例中的组件", "Components in this example")}</h3>
    ${components.map((resource) => (resource ? `<a href="${href(resource.type, resource.id)}" data-open="${key(resource)}" data-workflow-link="${resource.id}">${esc(l(resource.name))}${icon("arrow-up-right")}</a>` : "")).join("")}</div>
  </section>`;
}

/** @param {HTMLElement} target */
function connectPhoneRail(target) {
  const rail = target.querySelector(".phone-rail");
  const previous = target.querySelector('[data-phone-step="-1"]');
  const next = target.querySelector('[data-phone-step="1"]');
  if (
    !(rail instanceof HTMLElement) ||
    !(previous instanceof HTMLButtonElement) ||
    !(next instanceof HTMLButtonElement)
  )
    return;

  const sync = () => {
    previous.setAttribute("aria-disabled", String(rail.scrollLeft <= 1));
    next.setAttribute(
      "aria-disabled",
      String(rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1),
    );
  };
  for (const [button, direction] of /** @type {const} */ ([
    [previous, -1],
    [next, 1],
  ])) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      const [first, second] = rail.children;
      if (first && second)
        rail.scrollBy({
          left:
            direction *
            (second.getBoundingClientRect().left -
              first.getBoundingClientRect().left),
        });
    });
  }
  rail.addEventListener("scroll", sync, { passive: true });
  const resize = new ResizeObserver(() => {
    if (rail.isConnected) sync();
    else resize.disconnect();
  });
  resize.observe(rail);

  /** @type {{pointer: number; x: number; scroll: number} | undefined} */
  let drag;
  let moved = false;
  rail.addEventListener("pointerdown", (event) => {
    moved = false;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    drag = {
      pointer: event.pointerId,
      x: event.clientX,
      scroll: rail.scrollLeft,
    };
  });
  rail.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    const distance = drag.x - event.clientX;
    if (!moved) {
      if (Math.abs(distance) < 7) return;
      moved = true;
      rail.setPointerCapture(drag.pointer);
      rail.classList.add("is-dragging");
    }
    rail.scrollLeft = drag.scroll + distance;
  });
  /** @param {PointerEvent} event */
  const endDrag = (event) => {
    if (drag?.pointer !== event.pointerId) return;
    drag = undefined;
    rail.classList.remove("is-dragging");
  };
  rail.addEventListener("pointerup", endDrag);
  rail.addEventListener("pointercancel", endDrag);
  rail.addEventListener("lostpointercapture", endDrag);
  rail.addEventListener("pointerleave", (event) => {
    if (!rail.hasPointerCapture(event.pointerId)) endDrag(event);
  });
  rail.addEventListener(
    "click",
    (event) => {
      if (moved && event.detail) {
        event.preventDefault();
        event.stopPropagation();
      }
      moved = false;
    },
    true,
  );

  const browse = history.state?.browse;
  if (browse?.workflowFocus && browse.hash === location.hash) {
    rail.scrollTo({ left: browse.workflowScroll || 0, behavior: "instant" });
    const entry = rail.querySelector(
      `[data-workflow-link="${CSS.escape(browse.workflowFocus)}"]`,
    );
    if (entry instanceof HTMLElement) entry.focus({ preventScroll: true });
  }
  sync();
}
