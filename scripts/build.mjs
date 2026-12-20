import "./check.mjs";
import { scriptBudget } from "./script-budget.mjs";
import { build } from "esbuild";
import { mkdir, cp, rm, readFile, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { catalogEsbuildPlugin } from "./catalog-data.mjs";
import { generateDelivery } from "./delivery.mjs";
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
  "preview.html",
  "component-preview.html",
  "styles.css",
  "components.css",
  "preview.css",
  "app.js",
  "icons.js",
  "data.js",
  "catalog.js",
  "guidance-catalog.js",
  "guidance-registry.js",
  "catalog-pages.js",
  "search.js",
  "presentation.js",
  "preview-covers.js",
  "resource-tags.js",
  "live-cards.js",
  "components.js",
  "preview.js",
  "component-preview.js",
  "legacy-i18n.js",
  "legacy-theme.js",
  "legacy-translations.js",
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
const bundle = await build({
  entryPoints: {
    "atlas-shell": path.join(root, "app.js"),
    market: path.join(root, "market.css"),
  },
  outbase: root,
  assetNames: "[dir]/[name]",
  loader: { ".woff2": "file", ".svg": "file", ".webp": "file" },
  bundle: true,
  charset: "utf8",
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  minify: true,
  outdir: out,
  splitting: true,
  metafile: true,
  chunkNames: "atlas-[name]-[hash]",
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "linked",
  plugins: [catalogEsbuildPlugin(root)],
});
// Let the browser start static dependencies before parsing the entry module.
// Keep viewer, code, and other route-specific imports on demand.
const { startup } = await scriptBudget(bundle.metafile, root, out);
const preloads = startup
  .filter(({ file }) => file !== "atlas-shell.js")
  .map(({ file }) => `    <link rel="modulepreload" href="./${file}" />`)
  .join("\n");
const index = await readFile(path.join(root, "index.html"), "utf8");
await writeFile(
  path.join(out, "index.html"),
  index.replace("  </head>", `${preloads}\n  </head>`),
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
for (const file of [
  "licenses",
  "LICENSE",
  "ATTRIBUTION.md",
  "sources.lock.json",
])
  await cp(path.join(market, file), path.join(marketOut, file), {
    recursive: true,
  });
await generateDelivery(root, out);
