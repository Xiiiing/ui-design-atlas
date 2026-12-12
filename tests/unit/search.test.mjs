import { test } from "node:test";
import assert from "node:assert/strict";
import { createSearchIndex, rankSearch } from "../../search.js";
import { listedResources, resources, searchResources } from "../../catalog.js";

test("Exact bilingual names outrank partial names, aliases and descriptions; ties remain stable", () => {
  const rows = [
    { names: "Other", description: "A border beam demo" },
    { names: "Alias", aliases: ["border beam", "流光边框"] },
    { names: "Border Beam Card" },
    { names: { en: "Border Beam", zh: "流光边框" } },
    { names: "Border Beam" },
  ];
  const index = createSearchIndex(rows, (r) => r);
  assert.deepEqual(rankSearch(rows, "  ＢＯＲＤＥＲ   BEAM ", index), [
    rows[3],
    rows[4],
    rows[2],
    rows[1],
    rows[0],
  ]);
  assert.deepEqual(rankSearch(rows, "流光边框", index), [rows[3], rows[1]]);
  assert.deepEqual(rankSearch(rows, "", index), rows);
  assert.deepEqual(rankSearch(rows, "absent", index), []);
});

test("Catalog searches preserve aliases, all-word matching, candidate filters and no-query order", () => {
  for (const query of ["流光边框", "Border Beam"])
    assert.equal(searchResources(query)[0].id, "magicui-border-beam");
  assert.ok(searchResources("微软").length > 0);
  assert.ok(
    searchResources("微软").every((r) => r.libraryIds.includes("fluent")),
  );
  assert.ok(searchResources("antd 表格").some((r) => r.id === "antd-table"));
  assert.equal(searchResources("antd no-such-word").length, 0);
  const candidates = resources.filter((r) => r.category === "forms");
  assert.ok(
    searchResources("antd", candidates).every((r) => candidates.includes(r)),
  );
  assert.deepEqual(searchResources("  "), listedResources);
  assert.deepEqual(searchResources("button"), searchResources("button"));
});

test("Legacy folio links find Morrow independently of descriptive copy", () => {
  const morrow = resources.filter(
    (r) => r.caseId === "folio" || r.id === "folio",
  );
  assert.equal(morrow.length, 12);
  for (const r of morrow) {
    assert.ok(r.aliases.includes("folio"), r.id);
    const row = {
      ...r,
      description: { en: "Rewritten description", "zh-CN": "修改后的介绍" },
    };
    const index = createSearchIndex([row], (item) => ({
      names: item.name,
      aliases: item.aliases,
      description: item.description,
    }));
    assert.deepEqual(rankSearch([row], "folio", index), [row]);
  }
  assert.deepEqual(
    searchResources(
      "folio",
      resources.filter(
        (r) => r.type === "component" && r.categories.includes("forms"),
      ),
    ).map((r) => r.id),
    ["folio-form"],
  );
});

test("Bilingual labels find the members of every visual, purpose and interaction facet", async () => {
  const { default: taxonomy } = await import("../../content/taxonomy.json", {
    with: { type: "json" },
  });
  for (const [facet, field] of [
    ["styles", "styleIds"],
    ["categories", "categories"],
    ["interactions", "interactions"],
  ]) {
    for (const [id, labels] of Object.entries(taxonomy[facet])) {
      const members = listedResources.filter((resource) =>
        resource[field].includes(id),
      );
      for (const label of labels) {
        const result = new Set(searchResources(label));
        assert.ok(
          members.every((resource) => result.has(resource)),
          label,
        );
      }
    }
  }
  assert.deepEqual(
    searchResources("编辑式 card", resources)
      .filter((r) => r.type === "component")
      .map((r) => r.id),
    ["folio-card", "folio-pricing"],
  );
});
