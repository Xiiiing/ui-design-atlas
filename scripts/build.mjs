import "./check.mjs";
import { scriptBudget } from "./script-budget.mjs";
import { build } from "vite";
import { mkdir, cp, rm, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { catalogBrowserPlugin, compactCatalog, readCatalogSnapshot } from "./catalog-data.mjs";
import { generateDelivery } from "./delivery.mjs";
import { buildMoments } from "./ui-moments.mjs";
import { bundleDirectPreviews } from "./preview-bundle.mjs";
import { buildCardCovers } from "./cover-assets.mjs";
import { findResource, isListed, listedResources, resourcePreview } from "../catalog.js";
import { directPreviewURL } from "../presentation.js";
import {
  directExamples,
  featuredComponents,
  eagerCoverCount,
} from "../atlas/library-classification.js";
import { cardCoverURL } from "../preview-covers.js";
const root = fileURLToPath(new URL("../", import.meta.url));
const example = path.join(root, "examples/shadcn-admin");
const shellCheck = spawnSync("npm", ["run", "check:shell"], {
  cwd: root,
  stdio: "inherit",
});
if (shellCheck.status !== 0) process.exit(shellCheck.status || 1);
for (const command of ["build"]) {
  const result = spawnSync("npm", ["run", command], {
    cwd: example,
    stdio: "inherit",
  });
  if (result.status !== 0) process.exit(result.status || 1);
}
const out = path.join(root, "dist");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const assets = [
  "styles.css",
  "app.js",
  "icons.js",
  "catalog.js",
  "guidance-catalog.js",
  "guidance-registry.js",
  "catalog-pages.js",
  "search.js",
  "presentation.js",
  "preview-covers.js",
  "resource-tags.js",
  "live-cards.js",
  "favicon.svg",
  "logo.svg",
  "logo-reverse.svg",
  ".nojekyll",
];
for (const file of assets)
  await cp(path.join(root, file), path.join(out, file));
await cp(path.join(root, "atlas"), path.join(out, "atlas"), {
  recursive: true,
});
await cp(path.join(root, "content"), path.join(out, "content"), {
  recursive: true,
});
await cp(path.join(root, "assets"), path.join(out, "assets"), {
  recursive: true,
});
const { versions: coverVersions, packs } = process.argv.includes("--capture-previews")
  ? { versions: new Map(), packs: null }
  : await buildCardCovers(root, out, listedResources);
const packed = compactCatalog(await readCatalogSnapshot(root), coverVersions);
const bundle = await build({
  root,
  configFile: false,
  publicDir: false,
  base: "./",
  define: {
    "import.meta.env.ATLAS_COVER_PACKS": JSON.stringify(packs && {
      light: packs.light.file,
      dark: packs.dark.file,
      members: packs.members,
    }),
  },
  plugins: [catalogBrowserPlugin(root, packed)],
  build: {
    outDir: out,
    emptyOutDir: false,
    target: "es2022",
    assetsInlineLimit: 0,
    modulePreload: false,
    license: { fileName: "atlas-licenses.md" },
    rolldownOptions: {
      onwarn(warning, warn) {
        // This bundle runs entirely in the browser, including every Radix island.
        if (
          warning.code === "MODULE_LEVEL_DIRECTIVE" &&
          warning.message.includes('"use client"') &&
          warning.message.includes("@radix-ui/")
        )
          return;
        warn(warning);
      },
      input: {
        "atlas-shell": path.join(root, "app.js"),
        market: path.join(root, "market.css"),
      },
      output: {
        // The asynchronous catalog fallback can make Rolldown emit an empty
        // entry that only imports the app. Point HTML and lazy modules at
        // the code itself so that wrapper never costs a network round trip.
        entryFileNames: (chunk) =>
          chunk.name === "atlas-shell" && !chunk.moduleIds.length ? "atlas-entry.js" : "[name].js",
        chunkFileNames: (chunk) =>
          chunk.name === "atlas-shell" ? "atlas-shell.js" : "atlas-[name]-[hash].js",
        assetFileNames: (asset) =>
          asset.names[0]?.endsWith(".css")
            ? "[name].css"
            : asset.originalFileNames[0] || "[name][extname]",
        // Keep everything shared by the bootstrap in one request. Dynamic
        // imports stay separate even when they reuse the catalog or DOM helpers.
        codeSplitting: {
          groups: [
            {
              name: "atlas-shell",
              test: (id) => path.resolve(id) === path.join(root, "app.js"),
            },
          ],
        },
      },
    },
  },
});
const { routes } = await scriptBudget(bundle.output, root, out, packed.json);
const leading = featuredComponents
  .map((id) => findResource(id, "component"))
  .filter((resource) => resource && isListed(resource))
  .slice(0, eagerCoverCount);
const covers = leading.map(({ cover, libraryIds }) => ({
  light: cardCoverURL(cover, "light", coverVersions.get(cover)),
  dark: cardCoverURL(cover, "dark", coverVersions.get(cover)),
  libraryIds,
}));
const trial = leading.find((item) => directExamples.has(item.id));
// Use the exact same local document and query order as the real iframe.
// The browser may satisfy the later navigation from its ordinary HTTP cache.
const preview = trial && {
  libraryIds: trial.libraryIds,
  urls: Object.fromEntries(
    ["zh-CN", "en"].map((lang) => [
      lang,
      {
        light: directPreviewURL(resourcePreview(trial, lang, "light")),
        dark: directPreviewURL(resourcePreview(trial, lang, "dark")),
      },
    ]),
  ),
};
const index = await readFile(path.join(root, "index.html"), "utf8");
await writeFile(path.join(out, packed.id + ".json"), packed.json);
await writeFile(
  path.join(out, "index.html"),
  index
    .replace("/* atlas-route-hints */ null", () =>
      JSON.stringify({ routes, covers, preview }).replaceAll("<", "\\u003c"),
    )
    .replace("<!-- atlas-catalog -->", () =>
      `<script type="application/json" id="${packed.id}">${packed.json}</script>`,
    ),
);
await cp(path.join(root, "vendor"), path.join(out, "vendor"), {
  recursive: true,
});
await mkdir(path.join(out, "examples/shadcn-admin"), { recursive: true });
await cp(path.join(example, "dist"), path.join(out, "examples/shadcn-admin"), {
  recursive: true,
});
for (const file of ["LICENSE", "ATTRIBUTION.md"])
  await cp(
    path.join(example, file),
    path.join(out, "examples/shadcn-admin", file),
  );
// Independent UI sources are built separately and keep their own providers and lockfile.
const market = path.join(root, "examples/ui-market");
const marketBuild = spawnSync("npm", ["run", "build"], {
  cwd: market,
  stdio: "inherit",
});
if (marketBuild.status !== 0) process.exit(marketBuild.status || 1);
const marketOut = path.join(out, "examples/ui-market");
await mkdir(marketOut, { recursive: true });
await cp(path.join(market, "dist"), marketOut, { recursive: true });
await bundleDirectPreviews(marketOut);
for (const file of [
  "licenses",
  "LICENSE",
  "ATTRIBUTION.md",
  "sources.lock.json",
])
  await cp(path.join(market, file), path.join(marketOut, file), {
    recursive: true,
  });
await cp(buildMoments(root), path.join(out, "examples/ui-moments"), {
  recursive: true,
});
await generateDelivery(root, out);
