import { createHash } from "node:crypto";
import { lstat, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";
import sharp from "sharp";
import {
  designScope,
  eagerCoverCount,
  featuredComponents,
} from "../atlas/library-classification.js";
import { cardCoverURL, coverURL } from "../preview-covers.js";

const themes = ["light", "dark"];
const digest = (buffers) => {
  const hash = createHash("sha256");
  for (const buffer of buffers) hash.update(buffer);
  return hash.digest("base64url").slice(0, 12);
};

async function encodeCard(root, cover) {
  if (!/^\.\/assets\/previews\/[a-zA-Z0-9_-]+\.png$/.test(cover))
    throw Error("Unexpected cover path: " + cover);
  const variants = {};
  for (const theme of themes) {
    const file = path.join(root, coverURL(cover, theme));
    if (!(await lstat(file)).isFile())
      throw Error("Expected a regular file: " + file);
    const png = await readFile(file);
    const webp = await sharp(png)
      .webp({ lossless: true, effort: 5 })
      .toBuffer();
    variants[theme] = { original: png.length, webp };
  }
  return variants;
}

// Keep small images independent so a single slow response cannot block their
// paint. Group the larger secondary covers only when all of them are needed.
const front = featuredComponents.slice(0, 9);
async function writePacks(out, cards, encoded, versions) {
  const members = front
    .slice(eagerCoverCount)
    .map((id) => cards.find((c) => c.id === id)?.cover)
    .filter(
      (cover) =>
        versions.has(cover) &&
        themes.every((theme) => encoded.get(cover)[theme].webp.length >= 6000),
    );
  if (members.length < 3) return null;
  const packs = { members };
  const output = [];
  for (const theme of themes) {
    const values = members.map((cover) =>
      encoded.get(cover)[theme].webp.toString("base64"),
    );
    const json = JSON.stringify(values);
    const gzip = gzipSync(json).length;
    if (gzip > 80_000) return null;
    const file =
      "./assets/previews/cards-" + theme + "-" + digest([json]) + ".json";
    output.push({ file, json });
    packs[theme] = { file, gzip };
  }
  for (const { file, json } of output)
    await writeFile(path.join(out, file), json);
  return packs;
}

export async function buildCardCovers(root, out, resources) {
  const cards = resources.filter((item) => !designScope(item));
  const encoded = new Map();
  // Bound the number of full-size decodes, then keep only the compressed bytes.
  const queue = cards.values();
  async function encodeNext() {
    for (const { cover } of queue)
      encoded.set(cover, await encodeCard(root, cover));
  }
  await Promise.all(Array.from({ length: 4 }, encodeNext));

  // Keep the most visited cards independent. Use 64 stable groups elsewhere
  // so the critical script does not carry hundreds of high-entropy hashes.
  // Each image remains a separate file. Order changes never invalidate a group.
  const groups = new Map();
  for (const { id, cover } of cards) {
    const variants = Object.values(encoded.get(cover));
    if (variants.some(({ webp, original }) => webp.length >= original))
      continue;
    const key = front.includes(id) ? cover : digest([cover])[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(cover);
  }
  const versions = new Map();
  for (const group of groups.values()) {
    const version = digest(
      group
        .sort()
        .flatMap((cover) => [
          cover,
          ...themes.map((theme) => encoded.get(cover)[theme].webp),
        ]),
    );
    for (const cover of group) versions.set(cover, version);
  }
  const files = {};
  for (const { cover } of cards) {
    const version = versions.get(cover);
    const sizes = { version: version || "" };
    for (const theme of themes) {
      const { original, webp } = encoded.get(cover)[theme];
      if (version)
        await writeFile(
          path.join(out, cardCoverURL(cover, theme, version)),
          webp,
        );
      sizes[theme] = { original, delivered: version ? webp.length : original };
    }
    files[cover] = sizes;
  }
  const packs = await writePacks(out, cards, encoded, versions);
  await writeFile(
    path.join(out, "cover-budget.json"),
    JSON.stringify({ files, packs }),
  );
  console.log("Lossless WebP cards: " + versions.size + "/" + cards.length);
  return { versions, packs };
}
