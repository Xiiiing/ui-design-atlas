// @ts-check
import { all, element, maybe } from "./dom.js";

/** @param {HTMLElement} main */
export function mountHomeChapters(main) {
  const panels = [...all("[data-home-panel]", main)];
  const navigation = element("#topbar");
  const canAnimate = matchMedia("(prefers-reduced-motion: no-preference)");
  const listeners = new AbortController();
  let lastWheel = -Infinity;
  let directionOfWheel = 0;

  main.setAttribute("data-home-chapters", "");

  /** @param {number} direction */
  function nextPanel(direction) {
    const top = navigation.offsetHeight;
    const bounds = panels.map((panel) => panel.getBoundingClientRect());
    let current = 0;
    while (current + 1 < bounds.length && bounds[current + 1].top <= top + 2)
      current++;
    const rect = bounds[current];
    // Allow native scrolling inside a section that cannot fit in a short viewport.
    if (rect.height > innerHeight - top + 2 &&
        (direction > 0 ? rect.bottom > innerHeight + 2 : rect.top < top - 2))
      return null;
    return panels[current + direction];
  }

  /** @param {HTMLElement|undefined} panel @param {boolean} moveFocus */
  function go(panel, moveFocus) {
    if (!panel) return;
    if (moveFocus) maybe("h1, h2, h3", panel)?.focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start", behavior: canAnimate.matches ? "smooth" : "instant" });
  }

  main.addEventListener("wheel", (event) => {
    if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const direction = Math.sign(event.deltaY);
    const panel = nextPanel(direction);
    if (panel === null) return;
    event.preventDefault();
    const now = performance.now();
    const momentum = direction === directionOfWheel && now - lastWheel < 155;
    lastWheel = now;
    directionOfWheel = direction;
    if (!momentum) go(panel, false);
  }, { passive: false, signal: listeners.signal });

  window.addEventListener("keydown", (event) => {
    if (!["PageDown", "PageUp"].includes(event.key) || event.defaultPrevented ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        document.querySelector("dialog[open]") ||
        (event.target instanceof Element &&
          event.target.closest("input, textarea, select, [contenteditable], [role=listbox], [role=menu]"))) return;
    const panel = nextPanel(event.key === "PageDown" ? 1 : -1);
    if (panel === null) return;
    event.preventDefault();
    if (!event.repeat) go(panel, true);
  }, { signal: listeners.signal });

  return () => {
    listeners.abort();
    main.removeAttribute("data-home-chapters");
  };
}
