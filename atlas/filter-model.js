// @ts-check
import {
  componentPurpose,
  componentKind,
  designScope,
  resourcePlatforms,
} from "./library-classification.js";
import {
  findResource,
  isListed,
  searchResources,
  collectionResources,
} from "../catalog.js";
/** @typedef {import('./types').Resource} Resource */
/** @typedef {{view:string;params:URLSearchParams}} Route */
/** @param {string|undefined|null} value */
export const selections = (value) =>
  (value || "").split(",").filter((v) => v && v !== "all");
/** @type {Record<string,(resource:Resource)=>readonly string[]>} */
export const facetValues = {
  kind: (r) => [componentKind(r)],
  purpose: (r) => [componentPurpose(r)],
  scope: (r) => [designScope(r)],
  platform: resourcePlatforms,
  category: (r) => r.categories,
  library: (r) => r.libraryIds,
  interaction: (r) => r.interactions,
  visual: (r) => r.styleIds,
  technology: (r) => r.technologyIds,
  source: (r) => [r.provenance],
  project: (r) => [r.sourceId],
  style: (r) => [r.styleId],
  audience: (r) => [r.audience],
  motion: (r) => (r.motion ? ["yes"] : ["no"]),
};
/** @type {Record<string,string>} */
export const modeTypes = {
  components: "component",
  blocks: "block",
  pages: "page",
  cases: "case",
  motion: "motion",
};
/** @param {Route} route */
export const selectedType = (route) =>
  route.view === "favorites"
    ? route.params.get("type") || ""
    : modeTypes[route.view] || "";
// A comparison is an ordered selection of independently usable library entries.
export const comparisons = [
  { id: "cards", category: "cards", zh: "卡片", en: "Cards",
    ids: ["galaxy-tilt-card", "magicui-magic-card", "tremor-delivery-kpi", "effect-atlas-crosshair-image-reveal"] },
  { id: "buttons", category: "buttons", zh: "按钮", en: "Buttons",
    ids: ["magicui-ripple-button", "galaxy-synthwave", "effect-atlas-pixel-wipe-button", "galaxy-download"] },
  { id: "forms", category: "forms", zh: "表单与输入", en: "Forms & inputs",
    ids: ["galaxy-username", "antd-form", "shadcn-admin-settings-form", "galaxy-spectrum"] },
  { id: "navigation", category: "navigation", zh: "导航", en: "Navigation",
    ids: ["beui-expandable-tabs", "magicui-dock", "ui-moments-leaf-tabs", "galaxy-menu"] },
  { id: "data", category: "data", zh: "数据概览", en: "Metrics",
    ids: ["tremor-delivery-kpi", "shadcn-admin-metric-cards", "bencho-context-meter", "magicui-number-ticker"] },
  { id: "table", category: "data", zh: "表格", en: "Tables",
    ids: ["antd-table", "fluent-data-grid", "shadcn-admin-task-table"] },
  { id: "feedback", category: "feedback", zh: "反馈", en: "Feedback",
    ids: ["sonner-toast-stack", "fluent-toast", "magicui-animated-list", "ui-moments-download-ring"] },
];
/** @param {Route} route @param {Record<string,string>} values */
export function comparisonFor(route, values) {
  if (
    !["explore", "components", "library"].includes(route.view) ||
    selections(values.platform).some((value) => value !== "web")
  )
    return;
  const choices = comparisons.filter(
    (item) => item.category === values.category,
  );
  const choice =
    choices.find((item) => item.id === values.compare) || choices[0];
  return choice;
}
/** @param {Record<string,string>} values @param {string} [omit] */
function facetMatcher(values, omit = "") {
  const checks = Object.entries(facetValues).flatMap(([name, get]) => {
    const selected = selections(values[name]);
    if (name === omit || !selected.length) return [];
    return [
      (/** @type {Resource} */ item) => {
        const tags = get(item);
        return selected.some((v) => tags.includes(v));
      },
    ];
  });
  return (/** @type {Resource} */ item) => checks.every((check) => check(item));
}

// Resolve exact control names before fuzzy matching descriptions or legacy tags.
const controlNames = new Map([
  ["按钮", "buttons"],
  ["button", "buttons"],
  ["buttons", "buttons"],
  ["开关", "switches"],
  ["switch", "switches"],
  ["switches", "switches"],
  ["toggle", "switches"],
  ["toggle switch", "switches"],
]);

// An unlisted item can be opened via a saved trial URL, even when the public
// query is empty. Keep it separate from ordinary results and their counts.
/** @param {Record<string,string>} values */
export function sharedTrial(values) {
  if (!values.demo) return;
  const item = findResource(values.demo, "component");
  if (item && !isListed(item) && facetMatcher(values)(item))
    return searchResources(values.q || "", [item])[0];
}

/** Explicit inputs: computing counts or detail neighbors never mutates navigation. @param {Resource[]} resources @param {Route} route @param {ReadonlySet<string>} favorites @param {Record<string,string>} [values] @param {string} [omit] */
export function filterResources(
  resources,
  route,
  favorites,
  values = Object.fromEntries(route.params),
  omit = "",
) {
  const type = selectedType(route),
    choice = comparisonFor(route, values),
    compare = choice && choice.id === values.compare && omit !== "category",
    collection = values.collection
      ? new Set(collectionResources(values.collection).map((r) => r.id))
      : null;
  const matches = facetMatcher(values, omit);
  const kind =
    route.view === "library" && !compare
      ? controlNames.get(values.q?.trim().toLowerCase() || "")
      : undefined;
  const matchesQuery = searchResources(
    kind ? "" : values.q || "",
    resources.filter((r) => {
      if (kind && componentKind(r) !== kind) return false;
      if (route.view === "library" && designScope(r)) return false;
      if (route.view === "designs" && !designScope(r)) return false;
      if (compare && !choice.ids.includes(r.id)) return false;
      if (route.view !== "favorites" && !isListed(r)) return false;
      if (collection && !collection.has(r.id)) return false;
      if (route.view === "favorites" && !favorites.has(`${r.type}:${r.id}`))
        return false;
      if (
        omit !== "type" &&
        type &&
        (type === "motion" ? !r.motion : r.type !== type)
      )
        return false;
      return matches(r);
    }),
  );
  // The detail viewer also uses this order for previous/next navigation.
  return compare && !values.q?.trim()
    ? matchesQuery.sort((a, b) => choice.ids.indexOf(a.id) - choice.ids.indexOf(b.id))
    : matchesQuery;
}
/** @param {Resource[]} resources @param {Route} route @param {ReadonlySet<string>} favorites @param {Record<string,string>} values @param {string} facet */
export function facetCounts(resources, route, favorites, values, facet) {
  return countFacet(
    filterResources(resources, route, favorites, values, facet),
    facet,
  );
}

/** @param {Resource[]} pool @param {string} facet */
export function countFacet(pool, facet) {
  const counts = new Map([["all", pool.length]]);
  for (const r of pool)
    for (const value of facet === "type"
      ? [r.type, ...(r.motion ? ["motion"] : [])]
      : facetValues[facet](r))
      counts.set(value, (counts.get(value) || 0) + 1);
  return counts;
}
