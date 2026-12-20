import { test } from "node:test";
import assert from "node:assert/strict";
import {
  componentKinds,
  componentKind,
} from "../../atlas/library-classification.js";
import { resources, searchResources } from "../../catalog.js";
import {
  filterResources,
  facetCounts,
  sharedTrial,
} from "../../atlas/filter-model.js";
const route = (view = "explore", query = "") => ({
  view,
  params: new URLSearchParams(query),
});
test("Facets combine OR within, AND across and count without their own selection", () => {
  const values = {
    category: "forms,data",
    library: "shadcn",
    interaction: "input",
  };
  const list = filterResources(resources, route(), new Set(), values);
  assert.ok(list.length);
  assert.ok(
    list.every(
      (r) =>
        r.categories.some((c) => ["forms", "data"].includes(c)) &&
        r.libraryIds.includes("shadcn") &&
        r.interactions.includes("input"),
    ),
  );
  const forms = facetCounts(resources, route(), new Set(), values, "category");
  assert.equal(
    forms.get("forms"),
    resources.filter(
      (r) =>
        r.categories.includes("forms") &&
        r.libraryIds.includes("shadcn") &&
        r.interactions.includes("input"),
    ).length,
  );
  const favorite = resources.find((r) => r.id === "folio-form");
  const saved = new Set([`${favorite.type}:${favorite.id}`]);
  assert.equal(
    facetCounts(resources, route("favorites"), saved, {}, "category").get(
      "all",
    ),
    1,
  );
  assert.equal(
    filterResources(
      resources,
      route("pages", "category=forms"),
      new Set(),
    ).some((r) => r.id === "folio-about"),
    true,
  );
  assert.equal(
    filterResources(resources, route("favorites", "type=page"), saved).length,
    0,
  );
});
test("Whole words outrank Forma noise and legacy filters keep matching identities", () => {
  const ranked = searchResources("form", resources);
  assert.ok(
    ranked.findIndex((r) => r.id === "antd-form") <
      ranked.findIndex((r) => r.id === "forma-button"),
  );
  assert.ok(searchResources("表单").length);
  assert.deepEqual(
    filterResources(
      resources,
      route(
        "components",
        "category=buttons&compare=buttons&style=folio&source=original",
      ),
      new Set(),
    ).map((r) => r.id),
    ["folio-button"],
  );
  const original = route("pages", "category=forms");
  const before = original.params.toString();
  facetCounts(
    resources,
    original,
    new Set(),
    Object.fromEntries(original.params),
    "type",
  );
  assert.equal(original.params.toString(), before);
});

test("Public results, facet totals and quick search share the curated catalogue", async () => {
  const { listedResources, discoveryGallery } =
    await import("../../catalog.js");
  const { searchContent } = await import("../../atlas/content-search.js");
  const hidden = resources.filter((r) => !listedResources.includes(r));
  assert.equal(hidden.filter((r) => r.sourceId === "original").length, 32);
  assert.equal(
    hidden.filter((r) => r.sourceId === "atlas-compositions").length,
    7,
  );
  assert.ok(hidden.every((r) => r.type === "component"));
  assert.deepEqual(new Set(discoveryGallery()), new Set(listedResources));
  assert.deepEqual(
    searchContent("")
      .filter((r) => r.domain === "ui")
      .map((r) => r.item),
    listedResources,
  );
  for (const view of ["explore", "components", "library", "motion"]) {
    const result = filterResources(resources, route(view), new Set());
    assert.ok(result.every((r) => listedResources.includes(r)));
    assert.equal(
      facetCounts(resources, route(view), new Set(), {}, "source").get("all"),
      result.length,
    );
  }
  const saved = new Set(hidden.map((r) => `component:${r.id}`));
  assert.deepEqual(
    filterResources(resources, route("favorites"), saved),
    hidden,
  );
  for (const item of hidden) {
    const values = { demo: item.id, project: item.sourceId, q: item.name.en };
    assert.equal(sharedTrial(values), item);
    assert.equal(sharedTrial({ ...values, q: "missing-component" }), undefined);
    assert.equal(sharedTrial({ ...values, project: "magicui" }), undefined);
    assert.ok(
      !filterResources(resources, route("library"), saved, values).includes(
        item,
      ),
    );
    assert.ok(!searchResources(item.name.en).includes(item));
    assert.ok(
      !searchContent(item.name["zh-CN"]).some((hit) => hit.item === item),
    );
  }
});

test("Each comparison contains one pattern across the four original cases", async () => {
  const { comparisons } = await import("../../atlas/filter-model.js");
  const compared = new Set();
  for (const { id, category, key } of comparisons) {
    const matches = filterResources(
      resources,
      route("library", `category=${category}&compare=${id}`),
      new Set(),
    );
    assert.deepEqual(
      new Set(matches.map((r) => r.caseId)),
      new Set(["folio", "forma", "orbit", "bloom"]),
    );
    assert.ok(matches.every((r) => r.key === key));
    for (const item of matches) compared.add(item);
  }
  assert.equal(compared.size, 32);
});

test("Concrete control types partition the public library and ignore their own selection in counts", () => {
  const library = route("library");
  const find = (values) =>
    filterResources(resources, library, new Set(), values);
  const grouped = Object.keys(componentKinds).flatMap((kind) => {
    const items = find({ kind });
    assert.ok(items.length, kind);
    return items;
  });
  assert.deepEqual(
    grouped.map((r) => r.id).sort(),
    find({})
      .map((r) => r.id)
      .sort(),
  );
  for (const q of ["开关", "Switch", "toggle switch"])
    assert.deepEqual(find({ q }), find({ kind: "switches" }));
  assert.ok(find({ q: "按钮" }).every((r) => componentKind(r) === "buttons"));
  const counts = facetCounts(
    resources,
    library,
    new Set(),
    { purpose: "input", kind: "switches" },
    "kind",
  );
  assert.equal(
    counts.get("buttons"),
    find({ kind: "buttons", purpose: "input" }).length,
  );
  assert.equal(counts.get("all"), find({ purpose: "input" }).length);
});
