// @ts-check
import { resources, resourceSearchIndex, isListed } from "../catalog.js";
import { guidance, tools } from "../guidance-catalog.js";
import { createSearchIndex, rankSearch } from "../search.js";
/** @type {import('./guidance-types').ContentHit[]} */
export const contentEntries = [
  ...resources.map((r) => ({
    id: r.id,
    domain: /** @type {const} */ ("ui"),
    key: `${r.type}:${r.id}`,
    view: r.type,
    name: r.name,
    get description() { return r.description; },
    item: r,
  })),
  ...guidance.map((g) => ({
    id: g.id,
    domain: /** @type {const} */ ("guidance"),
    key: `guidance:${g.id}`,
    view: "guidance",
    name: g.name,
    description: g.description,
    aliases: g.aliases,
    context: [g.purposes, g.kind, g.toolId],
    item: g,
  })),
  ...tools.map((g) => ({
    id: g.id,
    domain: /** @type {const} */ ("tool"),
    key: `tool:${g.id}`,
    view: "tools",
    name: g.name,
    description: g.description,
    aliases: g.aliases,
    context: [g.kind, g.technologies],
    item: g,
  })),
];
// Saved items use the complete index, including links from earlier editions.
const publicEntries = contentEntries.filter(({item}) => !("preview" in item) || isListed(item));
const referenceIndex = createSearchIndex(
  contentEntries.filter((hit) => hit.domain !== "ui"),
  (hit) => ({
    names: hit.name,
    aliases: hit.aliases,
    description: hit.description,
    context: hit.context,
  }),
);
// Keep the same normalized fields for the library and cross-domain results.
const index = {
  /** @param {import('./guidance-types').ContentHit} hit */
  get(hit) {
    return "preview" in hit.item
      ? resourceSearchIndex.get(hit.item)
      : referenceIndex.get(hit);
  },
};
/** @param {string} q @param {typeof contentEntries} [items] */
export const searchContent = (q, items = publicEntries) =>
  rankSearch(items, q, index);
