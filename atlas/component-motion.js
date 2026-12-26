// @ts-check

// These demos are useful to watch without operating their controls. A demo with
// a form, a setting, or a click that changes content needs an explicit trial.
const motionPreviews = new Set([
  "galaxy-typewriter",
  "galaxy-cubes",
  "galaxy-ribbon",
  "galaxy-rainbow",
  "galaxy-beacon",
  "magicui-animated-list",
  "magicui-blur-fade",
  "magicui-marquee",
  "magicui-meteors",
  "magicui-number-ticker",
  "magicui-particles",
  "magicui-text-animate",
  "magicui-word-rotate",
]);

/** @param {string} id */
export const hasMotionPreview = (id) =>
  motionPreviews.has(id) || id.startsWith("ui-moments-loader-") || id === "ui-moments-breath-orb";

/** @typedef {{cover:HTMLElement;enabled:()=>boolean;show:(active:boolean)=>void}} Preview */

export function createMotionPreviews() {
  /** @type {Map<HTMLElement, Preview>} */
  let previews = new Map();
  /** @type {Set<HTMLElement>} */
  const visible = new Set();
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let scheduled = 0;

  function refresh() {
    const playing = !reducedMotion.matches && !document.hidden
      ? [...previews.values()].filter(({ cover, enabled }) =>
          cover.isConnected && visible.has(cover) && enabled(),
        ).slice(0, 2)
      : [];
    for (const preview of previews.values())
      if (!playing.includes(preview)) preview.show(false);
    for (const preview of playing) preview.show(true);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, intersectionRatio } of entries) {
      if (!(target instanceof HTMLElement) || !previews.has(target)) continue;
      if (intersectionRatio >= 0.3) visible.add(target);
      else visible.delete(target);
    }
    cancelAnimationFrame(scheduled);
    scheduled = requestAnimationFrame(refresh);
  }, { threshold: 0.3 });

  reducedMotion.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);

  return {
    /** @param {Preview[]} items */
    observe(items) {
      const next = new Map(items.map((preview) => [preview.cover, preview]));
      for (const [cover, preview] of previews) {
        if (next.has(cover)) continue;
        observer.unobserve(cover);
        visible.delete(cover);
        preview.show(false);
      }
      for (const cover of next.keys())
        if (!previews.has(cover)) observer.observe(cover);
      previews = next;
      refresh();
    },
    refresh,
    stop() {
      observer.disconnect();
      visible.clear();
      cancelAnimationFrame(scheduled);
      for (const preview of previews.values()) preview.show(false);
      previews.clear();
    },
  };
}
