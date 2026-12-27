// @ts-check
import discovery from "./content/discovery.json?registry" with { type: "json" };
// Upstream standalone documents mount synchronously, without the Atlas message bridge.
/** @param {Document | null} doc */
export function dawnPreviewReady(doc) {
  const slot = doc?.getElementById("slot");
  return Boolean(slot && (slot.shadowRoot || slot).querySelector(":not(style, script)"));
}

// Capability overrides describe demo space, not the upstream component's type.
const canvasComponents = new Set([
  "fluent-dialog",
  "fluent-toast",
  "antd-form",
  "shadcn-admin-metric-cards",
  "shadcn-admin-task-drawer",
  "shadcn-admin-user-dialog",
  "shadcn-admin-settings-form",
  "shadcn-admin-filter-toolbar",
  "shadcn-admin-trend-chart",
]);
/** @param {import("./atlas/types").Resource} resource @returns {"inline"|"canvas"} */
export function experienceMode(resource) {
  if (resource.preview.mode) return resource.preview.mode;
  return resource.type !== "component" ||
    resource.preview.width >= 900 ||
    canvasComponents.has(resource.id) ||
    resource.kind === "pricing" ||
    resource.kind === "dialog" ||
    resource.id.endsWith("-dialog")
    ? "canvas"
    : "inline";
}
// One framing rule for screenshots, live cards and detail previews. The source
// component and its theme stay intact; only the surrounding demo viewport changes.
/** @param {import("./atlas/types").Resource} resource @param {"card"|"detail"|"quick"} [context] */
export function resourcePresentation(resource, context = "card") {
  const wide = resource.type !== "component" || resource.preview.width >= 900;
  const mode = experienceMode(resource);
  const canvasCard = context === "card" && mode === "canvas";
  const control = !wide && resource.category === "buttons";
  const tallCard = resource.kind === "pricing";
  const compactCanvas = [
    "bencho-context-meter",
    "watermelon-frequency-selector",
  ].includes(resource.id);
  const canvasWidth =
    tallCard || compactCanvas
      ? 400
      : resource.id === "shadcn-admin-trend-chart"
        ? 640
        : 960;
  const canvasHeight = compactCanvas
    ? 480
    : tallCard
      ? 440
      : resource.id === "shadcn-admin-trend-chart"
        ? 480
        : 640;
  return {
    mode,
    layout: wide ? "wide" : "compact",
    width: wide
      ? resource.preview.width
      : canvasCard
        ? canvasWidth
        : control && context === "card"
          ? 320
          : context === "card"
            ? 480
            : 400,
    height: wide
      ? resource.preview.height
      : canvasCard
        ? canvasHeight
        : control && context === "card"
          ? 240
          : context === "card"
            ? 360
            : 400,
    theme:
      /** @type {Record<string,string>} */ (discovery.previewThemes)[
        resource.id
      ] || (resource.sourceId === "shadcn-admin" ? "dark" : "light"),
    context,
    stageHeight:
      context === "detail"
        ? wide
          ? 660
          : 560
        : context === "quick"
          ? 520
          : 260,
  };
}

/** @param {string} url @param {string} parameter */
function appendPreviewParameter(url, parameter) {
  const [path, hash] = url.split("#");
  return (
    path +
    (path.includes("?") ? "&" : "?") +
    parameter +
    (hash ? "#" + hash : "")
  );
}

/** @param {string} url */
export function thumbnailURL(url) {
  return appendPreviewParameter(url, "thumb=1");
}

/** @param {string} url */
export function embeddedPreviewURL(url) {
  if (/[?&]embed=ui(?:&|$)/.test(url)) return url;
  return appendPreviewParameter(url, "embed=1");
}

/** @param {string} url */
export function inlinePreviewURL(url) {
  return appendPreviewParameter(embeddedPreviewURL(url), "inline=1");
}

/** @param {string} url */
export function directPreviewURL(url) {
  return appendPreviewParameter(inlinePreviewURL(url), "poster=1");
}
