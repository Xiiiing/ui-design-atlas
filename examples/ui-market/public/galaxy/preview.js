// Local Atlas controls. The example itself uses native HTML, SVG and CSS.
const params = new URLSearchParams(location.search);
const root = document.documentElement;
const { resource: resourceId, zh } = document.body.dataset;
const english = document.title;
const sample = document.querySelector("#sample");
const pause = document.querySelector("#pause");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const label = sample.querySelector("input");
const card = sample.querySelector(".content");
const wall = params.has("wall");
const automatic = wall || params.has("motion-preview") || params.has("thumb");
if (wall) {
  root.setAttribute("data-wall", "");
  if (!params.has("thumb") && !reduced.matches) {
    sample.querySelector("button, label")?.setAttribute("data-hover", "");
    if (label?.type === "checkbox")
      requestAnimationFrame(() => (label.checked = true));
  }
}
let paused = reduced.matches;

function send(type) {
  if (parent !== window && location.origin !== "null")
    parent.postMessage(
      { type, resourceId, locale: root.lang, theme: root.dataset.theme },
      location.origin,
    );
}

function render() {
  const chinese = root.lang === "zh-CN";
  document.title = chinese ? zh : english;
  if (sample.hasAttribute("role"))
    sample.setAttribute("aria-label", document.title);
  if (card) card.textContent = chinese ? "按住我" : "Hold Me : )";
  if (label) {
    if (label.id === "ser") {
      label.placeholder = chinese ? "搜索…" : "Search ...";
      label.setAttribute("aria-label", chinese ? "搜索" : "Search");
    } else if (label.type === "text") {
      label.placeholder = chinese ? "输入用户名" : "Enter username";
      label.setAttribute("aria-label", chinese ? "用户名" : "Username");
    } else
      label.setAttribute(
        "aria-label",
        resourceId === "galaxy-sky-switch"
          ? chinese
            ? "夜间模式"
            : "Night mode"
          : document.title,
      );
  }
  if (pause) {
    pause.hidden = automatic;
    pause.textContent = paused
      ? chinese
        ? "播放"
        : "Play"
      : chinese
        ? "暂停"
        : "Pause";
    root.toggleAttribute("data-paused", paused);
  }
  send("atlas:resource-state");
}

function configure(locale, theme) {
  if (["zh-CN", "en"].includes(locale)) root.lang = locale;
  if (["light", "dark"].includes(theme)) root.dataset.theme = theme;
  render();
}

pause?.addEventListener("click", () => {
  paused = !paused;
  render();
});
reduced.addEventListener("change", () => {
  paused = reduced.matches;
  render();
});
window.addEventListener("message", (event) => {
  const data = event.data;
  if (
    event.source !== parent ||
    event.origin !== location.origin ||
    (data?.resourceId && data.resourceId !== resourceId)
  )
    return;
  if (data?.type === "atlas:preview-config") configure(data.locale, data.theme);
  if (data?.type === "atlas:replay") {
    for (const animation of sample.getAnimations({ subtree: true }))
      animation.currentTime = 0;
  }
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !event.defaultPrevented) send("atlas:escape");
});
configure(params.get("lang"), params.get("theme") || "light");
send("atlas:inline-ready");
