import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validFavorite,
  readFavorites,
  importFavorites,
} from "../../atlas/favorite-data.js";

test("Favorite keys are complete known resource identities; persisted malformed data is filtered", () => {
  assert.equal(validFavorite("component:antd-table"), true);
  for (const key of [
    "component:antd-table:extra",
    "component:antd-table:",
    "bogus:antd-table",
    "component:missing",
    null,
    {},
  ])
    assert.equal(validFavorite(key), false);
  assert.deepEqual(
    [
      ...readFavorites(
        '["component:antd-table", "component:antd-table:extra"]',
      ),
    ],
    ["component:antd-table"],
  );
  for (const text of ["null", "{}", "broken"])
    assert.equal(readFavorites(text).size, 0);
});
test("Imports merge valid v1 backups and reject invalid files without changing existing favorites", () => {
  const existing = new Set(["case:screenbench-pureai"]);
  const backup = (favorites) =>
    JSON.stringify({ format: "ui-design-atlas", version: 1, favorites });
  assert.deepEqual(
    [
      ...importFavorites(
        backup(["component:antd-table", "case:screenbench-pureai"]),
        existing,
      ),
    ],
    ["case:screenbench-pureai", "component:antd-table"],
  );
  for (const text of [
    "null",
    "{}",
    backup(["component:antd-table", "component:antd-table:extra"]),
  ])
    assert.throws(() => importFavorites(text, existing));
  assert.deepEqual([...existing], ["case:screenbench-pureai"]);
});

test("Backups skip removed templates without accepting unknown identities", () => {
  const saved = ["case:folio", "page:orbit-about", "component:bloom-table", "component:galaxy-orbit-key"];
  assert.deepEqual([...readFavorites(JSON.stringify(saved))], ["component:galaxy-orbit-key"]);
  for (const version of [1, 2]) {
    const backup = (favorites) => JSON.stringify({format:"ui-design-atlas", version, favorites});
    const current = new Set(["component:ui-moments-bloom-toggle"]);
    assert.deepEqual([...importFavorites(backup(saved), current)], [...current, "component:galaxy-orbit-key"]);
    assert.throws(() => importFavorites(backup([...saved, "component:forma-unknown"]), current));
    assert.equal(current.size, 1);
  }
});
