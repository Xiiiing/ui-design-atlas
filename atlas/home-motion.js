// @ts-check
import { all, element } from "./dom.js";

const entrances = ".home-case-index > header, .home-rail-heading, .home-rail-track, .home-components > header, .home-components li";

/** @param {number} ratio */
function easedProgress(ratio) {
  const progress = Math.max(0, Math.min(1, ratio));
  return progress * progress * (3 - 2 * progress);
}

/** @param {HTMLElement} main */
export function mountHomeMotion(main) {
  const hero = element(".home-hero", main);
  const sections = [...all(entrances, main)];
  const canAnimate = matchMedia("(prefers-reduced-motion: no-preference)");
  const listeners = new AbortController();
  let frame = 0;

  function update() {
    frame = 0;
    if (!canAnimate.matches) return;
    const viewport = innerHeight;
    const departure = easedProgress((viewport * 0.84 - hero.getBoundingClientRect().bottom) / (viewport * 0.48));
    // Measure the stationary containers before updating their animated children.
    const arrivals = sections.map((section) =>
      easedProgress((viewport * 0.95 - section.getBoundingClientRect().top) / (viewport * 0.37)),
    );
    hero.style.setProperty("--home-departure", departure.toFixed(3));
    for (const [index, section] of sections.entries())
      section.style.setProperty("--home-arrival", arrivals[index].toFixed(3));
  }

  function schedule() {
    if (canAnimate.matches && !frame) frame = requestAnimationFrame(update);
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(main);
  window.addEventListener("scroll", schedule, { passive: true, signal: listeners.signal });
  window.addEventListener("resize", schedule, { signal: listeners.signal });
  canAnimate.addEventListener("change", schedule, { signal: listeners.signal });
  update();

  return () => {
    listeners.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
