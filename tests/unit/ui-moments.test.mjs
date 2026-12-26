import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { gallery } from "../../examples/ui-moments/src/catalog.mjs";
import {
  collectionResources,
  resources,
  searchResources,
} from "../../catalog.js";
import { filterResources } from "../../atlas/filter-model.js";
import {
  componentKind,
  componentPurpose,
} from "../../atlas/library-classification.js";

test("All five UI Moments collections partition the public library, including the Other index", () => {
  const groups = {
    controls: 36,
    loaders: 18,
    fluent: 51,
    astryx: 165,
    experimental: 55,
  };
  const ids = Object.entries(groups).flatMap(([group, count]) => {
    const collection = collectionResources("ui-moments-" + group);
    assert.equal(collection.length, count);
    return collection.map(({ id }) => id);
  });
  assert.equal(new Set(ids).size, 325);
  const library = filterResources(
    resources,
    { view: "library", params: new URLSearchParams("library=ui-moments") },
    new Set(),
  );
  assert.deepEqual(ids.sort(), library.map((r) => r.id).sort());
  assert.equal(collectionResources("ui-moments-04").length, 23);
  const integrations = library.filter((r) => r.codeProject === "ui-moments");
  assert.deepEqual(
    integrations.map((r) => r.id).sort(),
    gallery.map((r) => r.id).sort(),
  );
  for (const [libraryId, count] of [
    ["fluent", 51],
    ["astryx", 220],
  ]) {
    const family = integrations.filter((r) => r.libraryIds.includes(libraryId));
    assert.equal(family.length, count);
    assert.deepEqual(
      new Set(searchResources(libraryId, integrations)),
      new Set(family),
    );
    assert.equal(
      componentKind(family.find((r) => r.id.endsWith("-switch"))),
      "switches",
    );
  }
  assert.equal(
    componentPurpose(integrations.find((r) => r.id.endsWith("-timer"))),
    "feedback",
  );
  for (const lang of ["zh-CN", "en"]) {
    for (const field of ["prompt", "stylePrompt"])
      assert.equal(new Set(integrations.map((r) => r[field][lang])).size, 271);
    for (const r of integrations) {
      assert.ok(r.prompt[lang].includes(r.name[lang]), r.id);
      assert.ok(r.stylePrompt[lang].includes(r.principle[lang]), r.id);
      assert.ok(
        r.prompt[lang].includes(Object.values(r.libraryVersions)[0]),
        r.id,
      );
      assert.notEqual(r.description[lang], "Storybook example.");
    }
  }
});

test("Legacy Fluent UI entries retain their examples with migration guidance", () => {
  const legacy = gallery.filter(({ work }) =>
    work.credit.url.includes("/deprecated/"),
  );
  assert.deepEqual(legacy.map(({ sample }) => sample).sort(), [
    "alert",
    "virtualizer",
  ]);
  for (const { id } of legacy) {
    const r = resources.find((item) => item.id === id);
    assert.match(r.prompt["zh-CN"], /已弃用/);
    assert.match(r.prompt.en, /deprecated/);
    assert.ok(r.rules.en.some((rule) => rule.includes("deprecated")));
  }
});

test("The React gallery uses the locked libraries, including the stable core in the canary stories", async () => {
  const packages = Map.groupBy(gallery, (item) => item.source);
  for (const [source, examples] of packages) {
    const root = new URL(
      "../../examples/ui-moments/" + source + "/",
      import.meta.url,
    );
    const lock = JSON.parse(
      await readFile(new URL("package-lock.json", root), "utf8"),
    );
    const manifest = JSON.parse(
      await readFile(new URL("package.json", root), "utf8"),
    );
    const names = source.endsWith("experimental")
      ? ["@astryxdesign/charts", "@astryxdesign/lab", "@astryxdesign/vega"]
      : source.endsWith("fluent-ui")
        ? ["@fluentui/react-components"]
        : ["@astryxdesign/core"];
    for (const name of names) {
      const v = lock.packages["node_modules/" + name].version;
      assert.equal(manifest.dependencies[name], v);
      assert.ok(examples.every((item) => item.version === v));
    }
    if (source.includes("astryx")) {
      assert.equal(manifest.dependencies["@astryxdesign/core"], "0.7.17");
      assert.ok(!lock.packages["node_modules/@astryxdesign/cli"]);
    }
  }
});

test("The icon and avatar index separates symbols from action buttons and retains purpose filters", () => {
  const find = (suffix = "") =>
    filterResources(
      resources,
      { view: "library", params: new URLSearchParams("kind=icons" + suffix) },
      new Set(),
    );
  const group = find();
  assert.equal(group.length, 8);
  assert.equal(group.filter((r) => r.category === "avatars").length, 5);
  assert.equal(group.filter((r) => r.category === "icons").length, 3);
  assert.deepEqual(
    find("&library=fluent").map((r) => r.id),
    ["ui-moments-fluent-avatar-group"],
  );
  for (const [purpose, id] of [
    ["feedback", "ui-moments-astryx-avatar-status-dot"],
    ["navigation", "ui-moments-astryx-nav-icon"],
  ]) {
    assert.deepEqual(
      find("&purpose=" + purpose).map((r) => r.id),
      [id],
    );
  }
  for (const suffix of ["icon-button", "visually-hidden"])
    assert.equal(
      componentKind(
        resources.find((r) => r.id === "ui-moments-astryx-" + suffix),
      ),
      "buttons",
    );
});

test("Every UI Moments and React selection remains discoverable by name with combined filters", () => {
  const selected = [
    ...collectionResources("react-essentials"),
    ...resources.filter((item) => item.libraryIds.includes("ui-moments")),
  ];
  assert.equal(new Set(selected.map((item) => item.id)).size, 345);
  for (const item of selected) {
    for (const library of item.libraryIds) {
      for (const q of [item.name["zh-CN"], item.name.en]) {
        const params = new URLSearchParams({
          q,
          library,
          kind: componentKind(item),
          purpose: componentPurpose(item),
          motion: item.motion ? "yes" : "no",
        });
        const hits = filterResources(
          resources,
          { view: "library", params },
          new Set(),
        );
        // Names such as "Switch" also open an entire control type.
        assert.ok(hits.includes(item), item.id + " / " + library + " / " + q);
      }
    }
  }
});
