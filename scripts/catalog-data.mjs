import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveCasePages } from "../catalog-pages.js";
import { readGuidance } from "./guidance-data.mjs";
import taxonomy from "../content/taxonomy.json" with { type: "json" };
import { platforms } from "../atlas/library-classification.js";
const detailFields = new Set([
  "prompt",
  "stylePrompt",
  "principle",
  "rules",
  "tokens",
  "useCases",
  "subtitle",
  "scene",
  "files",
  "supportFiles",
  "sourceUrl",
  "originalUrl",
  "libraryVersions",
  "codeFormat",
  "codeProject",
  // Legacy case notes belong to the detail payload, not the library index.
  "english",
  "summary",
  "palette",
  "brief",
  "modules",
  "libraries",
  "notes",
]);
// Encode only exact matches. A new upstream URL or a one-off adapter keeps
// its full string until explicitly recognized. Each rule is [id prefix,
// document prefix, document suffix].
const previewPaths = [
  ["", "./examples/ui-market/index.html?item=", ""],
  ...["ui-moments", "galaxy", "dawnui", "effect-atlas", "motion-studies"].map(source => [
    source + "-", "./examples/ui-market/" + source + "/", "/index.html",
  ]),
  ...["fluent-ui", "astryx", "astryx/experimental"].map(folder => [
    folder === "fluent-ui" ? "ui-moments-fluent-" : "ui-moments-astryx-",
    "./examples/ui-moments/gallery/" + folder + "/dist/index.html?embed=ui&sample=", "",
  ]),
];
export const summaryOf = (resource) => ({
  ...Object.fromEntries(
    Object.entries(resource).filter(
      ([key]) => !detailFields.has(key) && key !== "pages",
    ),
  ),
  ...(resource.pages
    ? { pages: resource.pages.map(({ id }) => ({ id })) }
    : {}),
});
export function validateCatalog(
  resources,
  sources,
  libraries,
  discovery,
  vocabulary = taxonomy,
) {
  if (!Array.isArray(resources) || !resources.length)
    throw Error("Catalog must contain resources");
  const ids = new Set(),
    keys = new Set();
  const fail = (r, field) => {
    throw Error(`Invalid catalog ${r?.id || "?"}: ${field}`);
  };
  for (const r of resources) {
    if (
      !r ||
      !["component", "block", "page", "case"].includes(r.type) ||
      !/^[-a-z0-9]+$/.test(r.id)
    )
      fail(r, "identity");
    const key = `${r.type}:${r.id}`;
    if (keys.has(key) || ids.has(r.id)) fail(r, "duplicate identity");
    keys.add(key);
    ids.add(r.id);
    if (!["b2b", "b2c"].includes(r.audience)) fail(r, "audience");
    if (typeof r.motion !== "boolean") fail(r, "motion");
    if (r.codeProject && (r.codeProject !== "ui-moments" || r.sourceId !== "ui-moments" || r.codeFormat))
      fail(r, "source project");
    if (r.preview?.mode && !["inline", "canvas"].includes(r.preview.mode))
      fail(r, "preview mode");
    if (
      r.codeFormat &&
      (r.codeFormat !== "static" ||
        !r.files?.[0]?.startsWith("public/") ||
        !r.files[0].endsWith("/index.html"))
    )
      fail(r, "static code entry");
    for (const file of [...(r.files || []), ...(r.supportFiles || [])])
      if (
        typeof file !== "string" ||
        file.startsWith("/") ||
        file.includes("\\") ||
        file.split("/").some((part) => part === ".." || part.startsWith("."))
      )
        fail(r, "file path");
    if (r.type === "page" && r.caseId && !r.key) fail(r, "page key");
    if (!sources[r.sourceId]) fail(r, "source");
    for (const [field, allowed] of [
      ["platformIds", platforms],
      ["categories", vocabulary.categories],
      ["interactions", vocabulary.interactions],
      ["styleIds", vocabulary.styles],
      ["technologyIds", vocabulary.technologies],
      ["libraryIds", libraries],
    ]) {
      const values = r[field];
      if (field === "platformIds" && values === undefined) continue;
      if (
        !Array.isArray(values) ||
        (field !== "interactions" && !values.length) ||
        new Set(values).size !== values.length ||
        values.some((v) => !Object.hasOwn(allowed, v))
      )
        fail(r, field);
    }
    if (
      !vocabulary.categories[r.category] ||
      !vocabulary.provenance[r.provenance]
    )
      fail(r, "legacy category/provenance");
    for (const field of ["name", "description", "prompt", "stylePrompt"])
      for (const lang of ["zh-CN", "en"])
        if (typeof r[field]?.[lang] !== "string" || !r[field][lang].trim())
          fail(r, `${field}/${lang}`);
    if (
      !Number.isFinite(r.preview?.width) ||
      r.preview.width <= 0 ||
      !Number.isFinite(r.preview.height) ||
      r.preview.height <= 0
    )
      fail(r, "preview");
    if (r.type === "case" && (!r.pages?.length || r.pages.some((p) => !p.id)))
      fail(r, "pages");
  }
  for (const r of resources) {
    if (r.caseId && !keys.has(`case:${r.caseId}`)) fail(r, "case reference");
    for (const id of r.pageIds || [])
      if (!keys.has(`page:${id}`)) fail(r, "page reference");
    for (const p of r.pages || [])
      if (!keys.has(`page:${p.id}`)) fail(r, "case page reference");
  }
  for (const section of ["featured", "gallery", "cases"])
    for (const id of discovery[section])
      if (!ids.has(id)) throw Error(`Unknown discovery resource: ${id}`);
  for (const collection of discovery.collections) {
    for (const id of collection.resources || [])
      if (!ids.has(id)) throw Error(`Unknown collection resource: ${id}`);
    for (const category of collection.categories || [])
      if (!vocabulary.categories[category])
        throw Error(`Unknown collection category: ${category}`);
  }
  return resources;
}
export async function readCatalog(root) {
  return (await readCatalogSnapshot(root)).records;
}
export async function readCatalogSnapshot(root) {
  const read = (name) =>
    readFile(path.join(root, "content", name + ".json"), "utf8").then(
      JSON.parse,
    );
  const [resources, sources, libraries, discovery, vocabulary] =
    await Promise.all(
      ["resources", "sources", "libraries", "discovery", "taxonomy"].map(read),
    );
  const records = resolveCasePages(
    validateCatalog(resources, sources, libraries, discovery, vocabulary),
  );
  return { records, sources, libraries, discovery };
}
// The legacy explorer needs captions on its first page. Gallery cards use
// titles. Full-text queries already wait for the same deferred payload.
export function catalogSummaries(resources) {
  let components = 0;
  const initialCount = 24;
  // A catalog small enough to ship every caption has no deferred request.
  const deferSearch = resources.filter((r) => r.type === "component").length > initialCount;
  const descriptions = {};
  const search = {};
  const rows = resources.map((resource) => {
    const row = summaryOf(resource);
    if (deferSearch && (row.tags || row.aliases)) {
      search[row.id] = {
        ...(row.tags && { tags: row.tags }),
        ...(row.aliases && { aliases: row.aliases }),
      };
      delete row.tags;
      delete row.aliases;
    }
    if (row.type === "component" && ++components > initialCount) {
      descriptions[row.id] = row.description;
      delete row.description;
    }
    return row;
  });
  return { rows, descriptions, search };
}
export async function writeDetails(root, out) {
  const resources = await readCatalog(root);
  const { descriptions, search } = catalogSummaries(resources);
  await mkdir(path.join(out, "details"), { recursive: true });
  await writeFile(
    path.join(out, "details/descriptions.json"),
    // Keep the top-level id -> caption mapping readable by cached shells.
    JSON.stringify({ ...descriptions, _search: search }),
  );
  for (const r of resources)
    await writeFile(
      path.join(out, "details", `${r.type}-${r.id}.json`),
      JSON.stringify(r),
    );
}
function browserRegistry(name, records) {
  if (name === "libraries.json")
    return Object.fromEntries(
      Object.entries(records).map(([key, { id, name, aliases }]) => [key, { id, name, aliases }]),
    );
  if (name === "discovery.json") {
    const { collections, previewThemes } = records;
    return {
      collections: collections.map(({ description, ...collection }) => collection),
      previewThemes,
    };
  }
  return Object.fromEntries(
    Object.entries(records).map(([key, { id, name, license }]) => [key, { id, name, license }]),
  );
}
export function catalogBrowserPlugin(root, packed) {
  const catalog = "\0atlas-resources.js";
  return {
    name: "atlas-catalog-summary",
    enforce: "pre",
    handleHotUpdate(context) {
      if (path.dirname(context.file) !== path.join(root, "content")) return;
      for (const module of context.server.moduleGraph.getModulesByFile(
        path.join(root, "content/resources.json"),
      ) || [])
        context.server.moduleGraph.invalidateModule(module);
    },
    resolveId(id) {
      if (packed && id.endsWith("/content/resources.json")) return catalog;
    },
    async load(id) {
      if (id === catalog) return catalogModule(packed);
      if (new URLSearchParams(id.split("?")[1] || "").has("registry")) {
        const name = path.basename(id.split("?")[0]);
        if (["sources.json", "libraries.json", "discovery.json"].includes(name)) {
          if (packed)
            return `export { ${path.basename(name, ".json")} as default } from "/content/resources.json";`;
          const records = JSON.parse(await readFile(path.join(root, "content", name), "utf8"));
          return "export default " + JSON.stringify(browserRegistry(name, records));
        }
        const data = await readGuidance(root);
        if (id.split("?")[0] === path.join(root, "content/guidance.json"))
          return (
            "export default " +
            JSON.stringify(
              data.guidance.map(({ id }) => ({ id })),
            )
          );
        if (id.split("?")[0] === path.join(root, "content/tools.json"))
          return (
            "export default " +
            JSON.stringify(data.tools.map(({ id }) => ({ id })))
          );
      }
      if (id.split("?")[0] !== path.join(root, "content/resources.json"))
        return;
      return JSON.stringify((await readCatalog(root)).map(summaryOf));
    },
  };
}

// JSON has no array holes. For sparse columns either store row numbers or
// use a null dictionary index. A real null field is still a valid value.
function compactColumn(rows, key) {
  const values = [];
  const at = [];
  rows.forEach((row, index) => {
    if (row[key] === undefined) return;
    values.push(row[key]);
    at.push(index);
  });
  const sparse = at.length === rows.length ? {} : { at };
  if ((key === "name" || key === "description") &&
      values.every(v => Object.keys(v).length === 2 && "zh-CN" in v && "en" in v))
    return { ...sparse, values: values.map(v => v["zh-CN"]), en: values.map(v => v.en) };
  const raw = { ...sparse, values };
  const positions = new Map();
  const dictionary = [];
  const indices = Array(rows.length).fill(null);
  values.forEach((value, i) => {
    const token = JSON.stringify(value);
    if (!positions.has(token)) {
      positions.set(token, dictionary.length);
      dictionary.push(value);
    }
    indices[at[i]] = positions.get(token);
  });
  const encoded = { dictionary, values: indices };
  const bytes = column => Buffer.byteLength(JSON.stringify(column));
  return bytes(encoded) + 1000 < bytes(raw) ? encoded : raw;
}

// Change this key only when the reader and the data format become
// incompatible. The document carries the entire matching registry snapshot.
const catalogKey = "atlas-catalog-v1";
export function compactCatalog(snapshot, coverVersions) {
  const { rows } = catalogSummaries(snapshot.records);
  for (const row of rows) {
    const version = coverVersions?.get(row.cover);
    if (version) row.coverVersion = version;
    if (row.cover === `./assets/previews/${row.type}-${row.id}.png`)
      delete row.cover;
    if (row.category === row.categories[0]) delete row.category;
    const route = previewPaths.findIndex(([prefix, base, suffix]) =>
      row.id.startsWith(prefix) && row.preview.url === base + row.id.slice(prefix.length) + suffix,
    );
    if (route >= 0) row.preview = { ...row.preview, url: route };
  }
  const fields = [...new Set(rows.flatMap(Object.keys))].sort();
  const columns = Object.fromEntries(fields.map(key => [key, compactColumn(rows, key)]));
  const positions = new Map(rows.map((row, i) => [row.id, i]));
  const sources = browserRegistry("sources.json", snapshot.sources);
  const libraries = browserRegistry("libraries.json", snapshot.libraries);
  const discovery = browserRegistry("discovery.json", snapshot.discovery);
  for (const collection of discovery.collections)
    if (collection.resources)
      collection.resources = collection.resources.map(id => positions.get(id));
  // An inert script is still parsed as HTML raw text. Protect closing tags
  // and comment openers in upstream names and descriptions.
  const data = { count: rows.length, columns, paths: previewPaths, sources, libraries, discovery };
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return { id: catalogKey, json };
}

// Even if the document and JS came from different cache generations,
// column indices, preview paths and collection membership always agree.
function catalogModule({ id }) {
  return `
    const inline = document.getElementById("${id}");
    const { count, columns, paths, sources, libraries, discovery } = inline
      ? JSON.parse(inline.textContent)
      : await fetch("./${id}.json").then(response => response.json());
    inline?.remove();
    const rows = Array.from({ length: count }, () => ({}));
    for (const [key, { values, dictionary, at, en }] of Object.entries(columns)) {
      values.forEach((entry, i) => {
        if (dictionary && entry === null) return;
        let value = dictionary ? dictionary[entry] : entry;
        if (en) value = { "zh-CN": entry, en: en[i] };
        if (dictionary && value && typeof value === "object")
          value = Array.isArray(value) ? value.slice() : { ...value };
        rows[at ? at[i] : i][key] = value;
      });
    }
    for (const row of rows) {
      row.cover ??= "./assets/previews/" + row.type + "-" + row.id + ".png";
      row.category ??= row.categories[0];
      if (typeof row.preview.url === "number") {
        const [prefix, base, suffix] = paths[row.preview.url];
        row.preview.url = base + row.id.slice(prefix.length) + suffix;
      }
    }
    for (const collection of discovery.collections)
      if (collection.resources)
        collection.resources = collection.resources.map(i => rows[i].id);
    export { sources, libraries, discovery };
    export default rows;
  `;
}
