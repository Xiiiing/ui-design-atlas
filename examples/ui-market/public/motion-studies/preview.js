const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const px = (x) => x.toFixed(3) + "px";
const css = (el, rules) => Object.assign(el.style, rules);
const icons = {
  x: "M6 6l12 12M18 6 6 18",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-1.8 5.2L21 21",
  down: "m6 9 6 6 6-6",
  up: "m6 15 6-6 6 6",
  back: "m14 5-7 7 7 7",
  next: "m10 5 7 7-7 7",
  check: "m4 12 5 5L20 6",
  play: "M7 4 20 12 7 20Z",
  pause: "M6 5h3v14H6z M15 5h3v14h-3z",
  right: "M4 12h16m-6-6 6 6-6 6",
  left: "M20 12H4m6-6-6 6 6 6",
  star: "m12 2 3 7 7 .8-5.2 5 1.4 6.2-6.2-3.4L5.8 21l1.4-6.2L2 9.8 9 9Z",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  copy: "M10 8H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",
  refresh: "M20 10a8 8 0 1 0-.6 6M20 4v6h-6",
  focus: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 12h6M12 9v6",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  plus: "M4 12h16M12 4v16",
  expand: "M9 4H4v5M4 4l6 6m5 10h5v-5m0 5-6-6",
  shrink: "M4 9h5V4M9 9 3 3m17 12h-5v5m0-5 6 6",
  stack: "m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
};
function icon(key, size = 19) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (["play", "pause"].includes(key) ? "currentColor" : "none") +
    '" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' +
    icons[key] +
    '"/></svg>'
  );
}
$$("[data-icon]").forEach(
  (e) => (e.innerHTML = icon(e.dataset.icon, +e.dataset.size || 19)),
);
function saveEntry(key, val) {
  try {
    val === null
      ? localStorage.removeItem(key)
      : localStorage.setItem(key, val);
    return localStorage.getItem(key) === val;
  } catch {
    return false;
  }
}
function readEntry(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

const params = new URLSearchParams(location.search);
const html = document.documentElement;
const resourceId = document.body.dataset.resource;
const english = params.get("lang") === "en";
const localize = (zh, en) => (english ? en : zh);
html.lang = localize("zh-CN", "en");
if (english) {
  for (const el of $$("[data-en]")) el.textContent = el.dataset.en;
  for (const el of $$("[data-label]"))
    el.setAttribute("aria-label", el.dataset.label);
}
function send(type) {
  if (parent !== window && location.origin !== "null")
    parent.postMessage(
      { type, resourceId, theme: html.dataset.theme, locale: html.lang },
      location.origin,
    );
}
function theme(value) {
  html.dataset.theme = value === "dark" ? "dark" : "light";
  send("atlas:resource-state");
}
theme(params.get("theme"));
window.addEventListener("message", (event) => {
  const data = event.data;
  if (
    event.source !== parent ||
    event.origin !== location.origin ||
    (data?.resourceId && data.resourceId !== resourceId)
  )
    return;
  if (data?.type === "atlas:preview-config") theme(data.theme);
  if (data?.type === "atlas:replay") window.dispatchEvent(new Event("replay"));
});
// Let the component consume Escape before closing a full-size preview.
window.addEventListener("load", () => {
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing)
      send("atlas:escape");
  });
  send("atlas:inline-ready");
});
