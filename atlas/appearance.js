// @ts-check
import { icon } from "../icons.js";

const key = "atlas-shell-theme";
const system = matchMedia("(prefers-color-scheme: dark)");
/** @typedef {"system" | "light" | "dark"} Preference */
function preference() {
  try {
    const value = localStorage.getItem(key);
    if (value === "light" || value === "dark") return value;
  } catch {}
  return "system";
}

/** @type {Record<Preference, Preference>} */
const next = { system: "light", light: "dark", dark: "system" };
/** @type {Preference} */
let mode = preference();

/** @param {import("./types").Translate} t */
function label(t) {
  const labels = {
    system: t("跟随系统", "Follow system"),
    light: t("浅色", "Light"),
    dark: t("深色", "Dark"),
  };
  return t(
    `图鉴显示模式: ${labels[mode]}；切换为${labels[next[mode]]}`,
    `Atlas appearance: ${labels[mode]}; switch to ${labels[next[mode]]}`,
  );
}

const glyph = () =>
  icon(mode === "system" ? "monitor" : mode === "light" ? "sun" : "moon");

/** @param {import("./types").Translate} t */
export function appearance(t) {
  return `<span data-shell-mounted="appearance"><button type="button" class="icon-button appearance-trigger" data-mode="${mode}" aria-label="${label(t)}" title="${label(t)}">${glyph()}</button></span>`;
}

/** @param {Preference} value */
function apply(value) {
  mode = value;
  document.documentElement.dataset.themePreference = value;
  document.documentElement.dataset.theme =
    value === "system" ? (system.matches ? "dark" : "light") : value;
  const description = label((zh, en) =>
    document.documentElement.lang === "en" ? en : zh,
  );
  for (const el of document.querySelectorAll(".appearance-trigger")) {
    if (!(el instanceof HTMLButtonElement)) continue;
    el.dataset.mode = value;
    el.setAttribute("aria-label", description);
    el.title = description;
    el.innerHTML = glyph();
  }
  window.dispatchEvent(new Event("atlas:shell-theme"));
}

export function cycleAppearance() {
  const value = next[mode];
  try {
    localStorage.setItem(key, value);
  } catch {}
  apply(value);
}

apply(mode);
system.addEventListener("change", () => {
  if (mode === "system") apply(mode);
});
window.addEventListener("storage", (event) => {
  if (event.key === key) apply(preference());
});
