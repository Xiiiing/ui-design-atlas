import { test } from "node:test";
import assert from "node:assert/strict";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { findResource } from "../../catalog.js";
import { featuredComponents } from "../../atlas/library-classification.js";
import { buildCardCovers } from "../../scripts/cover-assets.mjs";
import { cardCoverURL, coverURL } from "../../preview-covers.js";

const fixtures = featuredComponents.slice(0, 9).map((id) => findResource(id));
const themes = ["light", "dark"];
async function workspace(t) {
  const dir = await mkdtemp(path.join(tmpdir(), "atlas-covers-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, "assets/previews"), { recursive: true });
  return dir;
}

test("Production thumbnails preserve pixels, and both delivery paths use the same bytes", async (t) => {
  const dir = await workspace(t);
  const { versions, packs } = await buildCardCovers(".", dir, fixtures);
  assert.equal(versions.size, fixtures.length);
  assert.ok(packs);
  const budget = JSON.parse(
    await readFile(path.join(dir, "cover-budget.json")),
  );
  assert.deepEqual(packs, budget.packs);
  const rgba = (bytes) =>
    sharp(bytes).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const theme of themes) {
    const pack = JSON.parse(await readFile(path.join(dir, packs[theme].file)));
    assert.equal(pack.length, packs.members.length);
    assert.ok(packs[theme].gzip <= 80000);
    for (const { cover } of fixtures) {
      const original = await readFile(coverURL(cover, theme));
      const file = cardCoverURL(cover, theme, versions.get(cover));
      const thumbnail = await readFile(path.join(dir, file));
      const png = await rgba(original);
      const webp = await rgba(thumbnail);
      assert.deepEqual(webp.info, png.info);
      assert.ok(png.data.equals(webp.data), file);
      assert.ok(thumbnail.length < original.length);
      const pos = packs.members.indexOf(cover);
      if (pos !== -1)
        assert.ok(Buffer.from(pack[pos], "base64").equals(thumbnail));
      assert.deepEqual(budget.files[cover][theme], {
        original: original.length,
        delivered: thumbnail.length,
      });
    }
  }
});

test("Reordering preserves cache keys and changing a dark image invalidates only its group and pack", async (t) => {
  const dir = await workspace(t);
  for (const { cover } of fixtures) {
    for (const theme of themes) {
      const name = coverURL(cover, theme);
      await copyFile(name, path.join(dir, name));
    }
  }
  const original = await buildCardCovers(dir, dir, fixtures);
  const reordered = await buildCardCovers(dir, dir, [...fixtures].reverse());
  assert.deepEqual(reordered, original);
  const changed = original.packs.members[0];
  await copyFile(
    coverURL(original.packs.members[1], "dark"),
    path.join(dir, coverURL(changed, "dark")),
  );
  const updated = await buildCardCovers(dir, dir, fixtures);
  assert.notEqual(
    updated.versions.get(changed),
    original.versions.get(changed),
  );
  assert.equal(
    updated.versions.get(fixtures[0].cover),
    original.versions.get(fixtures[0].cover),
  );
  assert.notEqual(updated.packs.dark.file, original.packs.dark.file);
  assert.equal(updated.packs.light.file, original.packs.light.file);
});

test("The encoder rejects traversal and symlinks, and development retains PNG URLs", async (t) => {
  const dir = await workspace(t);
  const { cover } = fixtures[0];
  assert.equal(cardCoverURL(cover, "dark"), coverURL(cover, "dark"));
  await assert.rejects(
    buildCardCovers(dir, dir, [{ cover: "./assets/previews/../escape.png" }]),
    /Unexpected cover/,
  );
  await symlink(path.resolve(cover), path.join(dir, cover));
  await assert.rejects(
    buildCardCovers(dir, dir, [fixtures[0]]),
    /regular file/,
  );
});
