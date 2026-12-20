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
// Each comparison shows a single pattern in the four case styles.
export const comparisonStyles = ["folio", "forma", "orbit", "bloom"];
export const comparisons = [
  { id: "cards", key: "card", category: "cards", zh: "卡片", en: "Cards" },
  {
    id: "buttons",
    key: "button",
    category: "buttons",
    zh: "按钮",
    en: "Buttons",
  },
  { id: "forms", key: "form", category: "forms", zh: "表单", en: "Forms" },
  {
    id: "navigation",
    key: "navigation",
    category: "navigation",
    zh: "导航",
    en: "Navigation",
  },
  {
    id: "pricing",
    key: "pricing",
    category: "cards",
    zh: "方案卡",
    en: "Pricing",
  },
  { id: "data", key: "stats", category: "data", zh: "数据概览", en: "Metrics" },
  { id: "table", key: "table", category: "data", zh: "表格", en: "Tables" },
  {
    id: "feedback",
    key: "dialog",
    category: "feedback",
    zh: "对话框",
    en: "Dialogs",
  },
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
  if (choice && selections(values.purpose).length) {
    const sample = findResource(`folio-${choice.key}`, "component");
    if (!sample || values.purpose !== componentPurpose(sample)) return;
  }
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
  return searchResources(
    kind ? "" : values.q || "",
    resources.filter((r) => {
      if (kind && componentKind(r) !== kind) return false;
      if (route.view === "library" && designScope(r)) return false;
      if (route.view === "designs" && !designScope(r)) return false;
      if (compare) {
        if (
          r.sourceId !== "original" ||
          r.type !== "component" ||
          r.key !== choice.key
        )
          return false;
      } else if (route.view !== "favorites" && !isListed(r)) return false;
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
