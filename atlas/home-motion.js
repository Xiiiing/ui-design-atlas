// @ts-check
import { all, element } from "./dom.js";

const entrances = ".home-cases-heading, .home-rail-heading, .home-rail-track, .home-components > header, .home-components li";

/** @param {number} ratio */
function easedProgress(ratio) {
  const progress = Math.max(0, Math.min(1, ratio));
  return progress * progress * (3 - 2 * progress);
}

/** @param {HTMLElement} main @param {MediaQueryList} canAnimate @param {AbortSignal} signal */
export function mountHomeMotion(main, canAnimate, signal) {
  const hero = element(".home-intro", main);
  const sections = [...all(entrances, main)].map((node) => ({ node, top: 0, progress: "" }));
  let frame = 0;
  let needsMeasurement = true;
  let viewport = 0;
  let heroBottom = 0;
  let heroProgress = "";

  function update() {
    frame = 0;
    if (!canAnimate.matches) return;
    const offset = scrollY;
    // Scrolling changes the offset. Only layout changes move the section anchors.
    if (needsMeasurement) {
      viewport = innerHeight;
      heroBottom = hero.getBoundingClientRect().bottom + offset;
      for (const section of sections)
        section.top = section.node.getBoundingClientRect().top + offset;
      needsMeasurement = false;
    }
    const departure = easedProgress((offset + viewport * 0.84 - heroBottom) / (viewport * 0.48)).toFixed(3);
    if (departure !== heroProgress) {
      hero.style.setProperty("--home-departure", departure);
      heroProgress = departure;
    }
    for (const section of sections) {
      const arrival = easedProgress((offset + viewport * 0.95 - section.top) / (viewport * 0.37)).toFixed(3);
      if (arrival === section.progress) continue;
      section.node.style.setProperty("--home-arrival", arrival);
      section.progress = arrival;
    }
  }

  function schedule() {
    if (canAnimate.matches && !frame) frame = requestAnimationFrame(update);
  }

  function layoutChanged() {
    needsMeasurement = true;
    schedule();
  }

  const observer = new ResizeObserver(layoutChanged);
  observer.observe(main);
  observer.observe(hero);
  for (const { node } of sections) observer.observe(node);
  window.addEventListener("scroll", schedule, { passive: true, signal });
  window.addEventListener("resize", layoutChanged, { signal });
  canAnimate.addEventListener("change", layoutChanged, { signal });
  update();

  signal.addEventListener("abort", () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  }, { once: true });
}
