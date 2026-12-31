import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { resources, listedResources } from "../../catalog.js";
import { createAICatalog } from "../../scripts/ai-catalog.mjs";

test("AI documents use published IDs, relative links and the selected entry points", async (t) => {
  const out = await mkdtemp(path.join(tmpdir(), "atlas-notes-"));
  t.after(() => rm(out, { recursive: true, force: true }));
  const ai = await createAICatalog(out);
  for (const r of resources) await ai.add(r, { entryFiles: ["example.tsx"] });
  await ai.finish();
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
