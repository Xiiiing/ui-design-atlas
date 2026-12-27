import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { directExamples } from "../atlas/library-classification.js";
import { findResource } from "../catalog.js";

// Only the automatic gallery trials use these exact static adapters. Avoid a
// second round trip in each iframe. Source views and ZIPs use the original tree.
const adapters = {
  galaxy: ["preview.css", "preview.js"],
  "ui-moments": [
    "upstream/gallery/originals/interaction.css",
    "shared/upstream.css",
    "shared/upstream.js",
    "shared/interaction.js",
  ],
};

export async function bundleDirectPreviews(marketOut) {
  for (const id of directExamples) {
    const { sourceId, preview } = findResource(id, "component");
    const slug = id.slice(sourceId.length + 1);
    if (
      !Object.hasOwn(adapters, sourceId) ||
      !/^[a-z0-9-]+$/.test(slug) ||
      preview.url !== `./examples/ui-market/${sourceId}/${slug}/index.html`
    )
      throw Error(`Unexpected gallery preview path for ${id}`);

    const base = path.join(marketOut, sourceId);
    const entry = path.join(base, slug, "index.html");
    let html = await readFile(entry, "utf8");
    for (const file of adapters[sourceId]) {
      const content = await readFile(path.join(base, file), "utf8");
      const css = file.endsWith(".css");
      const tag = css ? "style" : "script";
      const reference = css
        ? `<link rel="stylesheet" href="../${file}">`
        : `<script src="../${file}"></script>`;
      // Only embed self-contained files. Relative CSS URLs would change base.
      if (
        !html.includes(reference) ||
        /<\/(script|style)/i.test(content) ||
        (css && /url\s*\(|@import/i.test(content))
      )
        throw Error(
          `Review the gallery adapter before embedding ${file} in ${id}`,
        );
      html = html.replace(reference, () => `<${tag}>${content}</${tag}>`);
    }
    await writeFile(entry, html);
  }
}
