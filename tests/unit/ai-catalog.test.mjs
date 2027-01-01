import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { resources, listedResources } from "../../catalog.js";
import {
  resolveSelection,
  selectionLink,
  shortKey,
} from "../../atlas/ai-selection.js";
import { designTokens, exportDesign } from "../../scripts/design-export.mjs";
import { createAICatalog } from "../../scripts/ai-catalog.mjs";

test("AI documents use published IDs, relative links and the selected entry points", async (t) => {
  const out = await mkdtemp(path.join(tmpdir(), "atlas-notes-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  const ai = await createAICatalog(out);
  for (const r of resources) await ai.add(r, { entryFiles: ["example.tsx"] });
  await ai.finish();
  await exportDesign(process.cwd(), out);
  const read = (file) => readFile(path.join(out, file), "utf8");
  const index = await read("llms.txt");
  for (const [, file] of index.matchAll(/\]\((ai\/[^)]+)\)/g))
    assert.ok((await read(file)).length, file);
  const rows = JSON.parse(await read("ai/catalog.json"));
  assert.deepEqual(
    rows.map((row) => row.id),
    listedResources.map((r) => r.id),
  );
  const base = new URL("https://example.test/subpath/ai/");
  for (const row of rows) {
    const file = new URL(row.notes, base);
    const notes = await read("ai/" + row.notes);
    assert.ok(notes.includes(row.name.en) && notes.includes(row.name["zh-CN"]));
    assert.ok(notes.includes(row.license) && notes.includes("example.tsx"));
    assert.ok(
      (await read("ai/" + row.kind + ".md")).includes("](" + row.notes + ")"),
    );
    const links = [...notes.matchAll(/\]\(([^)]+)\)/g)].map(
      (m) => new URL(m[1], file).href,
    );
    for (const ref of [row.code, row.download])
      assert.ok(links.includes(new URL(ref, base).href), row.id);
  }
  assert.match(
    await read("ai/components/dawnui-shred-to-delete.md"),
    /Noncommercial/,
  );
});

test("Selection URLs identify only public resources and survive catalog reordering", () => {
  for (const resources of [listedResources.slice(0, 3), listedResources]) {
    const link = new URL(
      selectionLink(
        "https://example.test/subpath/#favorites?q=private",
        resources.map((r) => r.id),
        "en",
      ),
    );
    assert.equal(link.pathname, "/subpath/ai/collection.html");
    assert.ok(link.href.length < 2048);
    assert.ok(!link.href.includes("private"));
    assert.deepEqual(
      resolveSelection(link.searchParams, listedResources.toReversed()),
      resources,
    );
  }
  for (const query of [
    "keys=bad",
    "keys=1234&ids=antd-table",
    "ids=__proto__,../abc",
    "ids=",
  ])
    assert.deepEqual(
      resolveSelection(new URLSearchParams(query), listedResources),
      [],
    );
  assert.deepEqual(
    resolveSelection(
      new URLSearchParams("ids=unknown,antd-table,antd-table"),
      listedResources,
    ).map((r) => r.id),
    ["antd-table"],
  );
});

test("Large selections keep old keys, order and leading zeroes across catalog changes", () => {
  const base = "https://example.test/ui-design-atlas/#favorites";
  const rows = Array.from({ length: 497 }, (_, i) => ({
    id: "sample-resource-" + i + "-test",
  })).sort((a, b) => shortKey(a.id).localeCompare(shortKey(b.id)));
  assert.ok(shortKey(rows[0].id).startsWith("0"));
  let packed = "";
  for (const size of [490, 496, 497]) {
    const expected = rows.slice(0, size);
    const ids = expected.map((r) => r.id);
    const link = new URL(selectionLink(base, ids, "zh-CN"));
    assert.ok(link.href.length < 2048);
    assert.equal(link.searchParams.get("keys").startsWith("~"), size > 490);
    if (size === 496) packed = link.searchParams.get("keys");
    const legacy = new URLSearchParams({ keys: ids.map(shortKey).join("") });
    for (const params of [legacy, link.searchParams])
      assert.deepEqual(resolveSelection(params, rows.toReversed()), expected);
  }
  for (const invalid of ["0", "000", "AAAAAA!", "_______", "ABCD"]) {
    const params = new URLSearchParams({ keys: packed + invalid });
    assert.deepEqual(resolveSelection(params, rows), []);
  }
});

test("Exported Atlas tokens keep theme overrides, shared values and Chinese typography", async () => {
  const tokens = designTokens(await readFile("shell/theme.css", "utf8"));
  assert.notEqual(tokens.light["--canvas"], tokens.dark["--canvas"]);
  assert.notEqual(tokens.light["--atlas-blue"], tokens.dark["--atlas-blue"]);
  assert.equal(
    tokens.light["--control-radius"],
    tokens.dark["--control-radius"],
  );
  assert.equal(tokens["zh-CN"]["--display-weight"], "650");
  assert.throws(() => designTokens(":root{}"), /Incomplete/);
});
