// @ts-check
import { componentPurpose, componentPurposes, designScope, designScopes, platforms, resourcePlatforms } from "./atlas/library-classification.js";
import { categories, interactions, visualStyles } from "./resource-tags.js";
import { resolveCasePages } from "./catalog-pages.js";
import records from "./content/resources.json" with { type: "json" };
import sourceRecords from "./content/sources.json?registry" with { type: "json" };
import libraryRecords from "./content/libraries.json?registry" with { type: "json" };
import discoveryContent from "./content/discovery.json?registry" with { type: "json" };
import { createSearchIndex, rankSearch } from "./search.js";
import { createRequestCache } from "./atlas/resource-data.js";

// The same validated catalog feeds Node delivery and browser summaries. Build
// adapters strip detail fields from this JSON only for the browser bundle.
/** @type {import("./atlas/types").Resource[]} */
export const resources = resolveCasePages(
  /** @type {import("./atlas/types").Resource[]} */ (
    /** @type {unknown} */ (records)
  ),
);
// An explicit selection keeps new submissions from inheriting a project's
// previous editorial decision.
const retired = new Set([
  "atlas-upload",
  "atlas-steps",
  "atlas-search",
  "atlas-feedback",
  "atlas-pattern-cta",
  "atlas-pattern-footer",
  "atlas-pattern-gradient",
]);
/** @param {import("./atlas/types").Resource} resource */
export const isListed = ({ type, id }) => type !== "component" || !retired.has(id);
export const listedResources = resources.filter(isListed);

/** @type {Record<string,import("./atlas/types").Source>} */
export const sourceProjects = sourceRecords;
/** @type {Record<string,Pick<import("./atlas/types").Library,"id"|"name"|"aliases">>} */
export const libraries = libraryRecords;
/** @param {string} zh @param {string} en */
export const localized = (zh, en) => ({ "zh-CN": zh, en });
const byKey = new Map(resources.map((r) => [`${r.type}:${r.id}`, r]));
const byId = new Map(resources.map((r) => [r.id, r]));
/** @param {string} id @param {string} [type] */
export const findResource = (id, type) =>
  type ? byKey.get(`${type}:${id}`) : byId.get(id);
export const cases = resources.filter((r) => r.type === "case");
export const pages = resources.filter((r) => r.type === "page" && r.caseId);
export const components = resources.filter(
  (r) => r.type === "component" && r.caseId,
);
/** @param {string|undefined} id */
export const getCase = (id) =>
  /** @type {(import("./atlas/types").Resource & {pages:import("./atlas/types").CasePage[]})|undefined} */ (
    cases.find((r) => r.id === id)
  );
/** @param {string} id */
export const getPage = (id) => pages.find((r) => r.id === id);
/** @param {string} id */
export const getComponent = (id) => components.find((r) => r.id === id);
export const archivedCase = getCase("shadcn-admin");
export const upstream = sourceProjects["shadcn-admin"];
/** @param {import("./atlas/types").Resource} r */
export const resourceSource = (r) => sourceProjects[r.sourceId];
/** @param {import("./atlas/types").Resource} r @param {import("./atlas/types").Locale} [lang] @param {string} [scope] */
export function resourcePrompt(r, lang = "zh-CN", scope = r.type) {
  const text = scope === "style" ? r.stylePrompt : r.prompt;
  if (!text) throw new Error(`Resource details not loaded: ${r.type}:${r.id}`);
  return text[lang];
}
/** @param {import("./atlas/types").Resource} c @param {{id:string}} item @param {string} scope @param {import("./atlas/types").Locale} locale */
export function promptFor(c, item, scope, locale) {
  return resourcePrompt(
    scope === "system" || scope === "style" ? c : findResource(item.id) || c,
    locale,
    scope,
  );
}
/** @param {import("./atlas/types").Resource} c @param {import("./atlas/types").Resource|import("./atlas/types").CasePage} item @param {string} locale @param {string} theme */
export function previewURL(c, item, locale = "zh-CN", theme = "light") {
  if (c.source === "open-source") {
    const page =
      "pageIds" in item && item.pageIds ? getPage(item.pageIds[0]) : item;
    return `./examples/shadcn-admin/index.html?lang=${locale}&theme=${theme}${"pageIds" in item && item.pageIds ? "&component=" + item.key : ""}#${page?.path || "/"}`;
  }
  throw new Error("Missing preview URL for " + c.id);
}
/** @param {import("./atlas/types").Resource|null} r @param {string} [lang] @param {string} [theme] */
export function resourcePreview(r, lang = "zh-CN", theme = "light") {
  if (!r) throw new Error("Missing resource");
  if (r.preview.url)
    return `${r.preview.url}${r.preview.url.includes("?") ? "&" : "?"}lang=${lang}&theme=${theme}`;
  const c = getCase(r.type === "case" ? r.id : r.caseId);
  if (!c) throw new Error(`Missing case for ${r.id}`);
  return previewURL(c, r.type === "case" ? c.pages?.[0] || r : r, lang, theme);
}
/** @param {import("./atlas/types").Resource} r */
const resourceSearchFields = (r) => ({
  names: r.name,
  aliases: [
    r.aliases,
    r.tags,
    r.libraryIds.flatMap((id) => [libraries[id]?.name, libraries[id]?.aliases]),
  ],
  description: r.description,
  context: [r.categories, r.interactions, r.style, resourceSource(r)?.name],
  labels: [
    designScopes[designScope(r)] || componentPurposes[componentPurpose(r)],
    resourcePlatforms(r).map((id) => platforms[id]),
    r.categories.map((id) => categories[id]),
    r.interactions.map((id) => interactions[id]),
    r.styleIds.map((id) => visualStyles[id]),
  ],
});
// Browsing, counting facets and looking up an ID do not need normalized text.
// rankSearch only reads the index for a non-empty query.
function buildSearchIndex() {
  return createSearchIndex(resources, resourceSearchFields);
}
/** @type {ReturnType<typeof buildSearchIndex> | undefined} */
let searchIndex;
export const resourceSearchIndex = {
  /** @param {import("./atlas/types").Resource} item */
  get(item) {
    searchIndex ??= buildSearchIndex();
    return searchIndex.get(item);
  },
};
// Development and Node already have the complete summaries. Production
// shares one retryable request between listing, quick search and home search.
const pendingDescriptions = resources.filter((item) => !item.description);
export const needsDescriptions = () => pendingDescriptions.length > 0;
const descriptions = createRequestCache();
/** @typedef {Pick<import("./atlas/types").Resource, "tags"|"aliases">} SearchFields */
export async function loadDescriptions() {
  if (!needsDescriptions()) return;
  // The first version of this response only contained descriptions. A cached
  // v1 response cannot be used for searches with this smaller browser index.
  await descriptions.get("./details/descriptions.json?v=2", (value) => {
    const data = /** @type {Record<string, import("./atlas/types").Localized>} */ (value);
    const { _search: fields } = /** @type {{_search:Record<string,SearchFields>}} */ (value);
    if (!fields || typeof fields !== "object") throw Error("Missing catalog search fields");
    for (const { id } of pendingDescriptions)
      if (!data?.[id]?.en || !data[id]["zh-CN"])
        throw Error("Missing catalog description for " + id);
    for (const item of pendingDescriptions) item.description = data[item.id];
    for (const item of resources) {
      const extra = fields[item.id];
      if (extra?.aliases) item.aliases = extra.aliases;
      if (extra?.tags) item.tags = extra.tags;
    }
    // A filtered deep link may have searched the summaries before this request.
    searchIndex = undefined;
    pendingDescriptions.length = 0;
  });
}
/** @param {string} query @param {import("./atlas/types").Resource[]} [items] */
export const searchResources = (query, items = listedResources) =>
  rankSearch(items, query, resourceSearchIndex);

// Editorial discovery modules reference existing resources; no duplicate records.
export const discovery = discoveryContent;
/** @param {string} id @returns {import("./atlas/types").Resource[]} */
export function collectionResources(id) {
  const collection = discovery.collections.find((item) => item.id === id);
  if (!collection) return [];
  if (collection.resources)
    return collection.resources.map((id) => requireResource(id)).filter(isListed);
  return listedResources.filter(
    (r) =>
      (!collection.motion || r.motion) &&
      collection.categories.includes(r.category),
  );
}
/** @param {"featured"|"gallery"|"cases"} section @returns {import("./atlas/types").Resource[]} */
export const discoveryResources = (section) =>
  discovery[section].map((id) => requireResource(id)).filter(isListed);

/** @returns {import("./atlas/types").Resource[]} */
export function discoveryGallery() {
  const ordered = [
    ...discovery.featured,
    ...discovery.gallery,
    ...listedResources.map((r) => r.id),
  ];
  return [...new Set(ordered)].map((id) => requireResource(id)).filter(isListed);
}

/** @param {string} id @returns {import("./atlas/types").Resource} */
function requireResource(id) {
  const resource = findResource(id);
  if (!resource) throw new Error(`Unknown editorial resource: ${id}`);
  return resource;
}
