import { exportDesign } from "./design-export.mjs";
import { addVariants } from "./component-variants.mjs";
import { createAICatalog } from "./ai-catalog.mjs";
import { fileURLToPath } from "node:url";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import archiver from "archiver";
import { upstream, resources } from "../catalog.js";
import { deliveryFiles } from "./delivery-files.mjs";
import { writeDetails } from "./catalog-data.mjs";
import { generateGuidance } from "./guidance-data.mjs";
import { sourceArchive } from "./source-archive.mjs";
import { publishMoments } from "./ui-moments.mjs";
import { resourceCode } from "./resource-code.mjs";

export async function generateDelivery(
  root,
  out,
  { deferResources = false } = {},
) {
  const example = path.join(root, "examples/shadcn-admin");
  const market = path.join(root, "examples/ui-market");
  const marketOut = path.join(out, "examples/ui-market");
  await mkdir(path.join(out, "examples/shadcn-admin"), { recursive: true });
  await mkdir(marketOut, { recursive: true });
  await writeDetails(root, out);
  await generateGuidance(root, out);
  const allowLists = JSON.parse(
    await readFile(path.join(root, "content/delivery-files.json"), "utf8"),
  );
  if (
    !Array.isArray(allowLists["shadcn-admin"]) ||
    !Array.isArray(allowLists["ui-market"])
  )
    throw Error("Missing project delivery allowlist");
  const exampleDelivery = await deliveryFiles(
    example,
    allowLists["shadcn-admin"],
  );
  const marketDelivery = await deliveryFiles(market, allowLists["ui-market"]);
  const files = {};
  for (const file of exampleDelivery) {
    if (/\.(tsx?|css|json)$/.test(file))
      files[path.relative(example, file).split(path.sep).join("/")] =
        await readFile(file, "utf8");
  }
  for (const file of [
    "package.json",
    "package-lock.json",
    "vite.config.ts",
    "tsconfig.json",
    "tsconfig.app.json",
    "tsconfig.node.json",
    "index.html",
    "README.md",
    "LICENSE",
    "ATTRIBUTION.md",
  ])
    files[file] = await readFile(path.join(example, file), "utf8");
  await mkdir(path.join(out, "code"), { recursive: true });
  await writeFile(
    path.join(out, "code/shadcn-admin.json"),
    JSON.stringify({ source: upstream, files }),
  );
  // Include dependency notices from the actual lockfile installation, including font licenses.
  const notices = [
    "# Third-party dependency notices\n\nCollected from the installed, locked dependencies of the Atlas Shadcn Admin example.\n",
  ];
  async function packages(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const dirs = [];
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory() && e.name.startsWith("@"))
        for (const child of await readdir(full))
          dirs.push(path.join(full, child));
      else if (e.isDirectory()) dirs.push(full);
    }
    const nested = [];
    for (const pkg of dirs) {
      try {
        nested.push(...(await packages(path.join(pkg, "node_modules"))));
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
      }
    }
    return [...dirs, ...nested];
  }
  for (const dir of (
    await packages(path.join(example, "node_modules"))
  ).sort()) {
    try {
      const pkg = JSON.parse(
        await readFile(path.join(dir, "package.json"), "utf8"),
      );
      notices.push(
        `\n## ${pkg.name} ${pkg.version}\n\nLicense: ${typeof pkg.license === "string" ? pkg.license : JSON.stringify(pkg.license) || "See package notice"}\n`,
      );
      for (const f of await readdir(dir))
        if (/^(license|licence|copying|ofl|notice)(\.|$|-)/i.test(f)) {
          try {
            notices.push(
              "\n" + (await readFile(path.join(dir, f), "utf8")) + "\n",
            );
          } catch {}
        }
    } catch {}
  }
  const noticeText = notices.join("");
  await mkdir(path.join(out, "downloads"), { recursive: true });
  await writeFile(
    path.join(out, "examples/shadcn-admin/THIRD_PARTY_NOTICES.md"),
    noticeText,
  );
  const archive = archiver("zip", { zlib: { level: 6 } });
  const stream = createWriteStream(
    path.join(out, "downloads/shadcn-admin.zip"),
  );
  const done = new Promise((resolve, reject) => {
    stream.on("close", resolve);
    stream.on("error", reject);
    archive.on("error", reject);
  });
  archive.pipe(stream);
  for (const file of exampleDelivery) {
    const relative = path.relative(example, file).split(path.sep).join("/");
    if (
      !/^(node_modules|dist|\.git)\//.test(relative) &&
      !relative.endsWith(".tsbuildinfo")
    )
      archive.file(file, { name: "shadcn-admin/" + relative });
  }
  archive.append(noticeText, { name: "shadcn-admin/THIRD_PARTY_NOTICES.md" });
  await archive.finalize();
  await done;
  console.log(
    "Built Atlas, local React demo, source manifest, license notices and standalone project ZIP in dist/.",
  );

  // Keep the noncommercial demos in their individual archives, out of the
  // general project download, project source and unrelated resource bundles.
  const dawnFiles = {};
  const marketFiles = {};
  const marketBinaryFiles = {};
  for (const file of marketDelivery) {
    const rel = path.relative(market, file).split(path.sep).join("/");
    if (rel.startsWith("public/dawnui/") || rel === "licenses/dawnui-LICENSE") {
      dawnFiles[rel] = await readFile(file, "utf8");
      continue;
    }
    if (
      /\.(tsx?|m?jsx?|css|json|md|txt|html|svg|swift)$/.test(rel) ||
      /(^|\/)LICENSE$/.test(rel) ||
      rel.startsWith("licenses/")
    )
      marketFiles[rel] = await readFile(file, "utf8");
    else if (/\.(?:woff2?|png|jpe?g|webp|avif|ico)$/i.test(rel))
      marketBinaryFiles[rel] = (await readFile(file)).toString("base64");
  }
  marketFiles["atlas-catalog.json"] = JSON.stringify(
    resources
      .filter((r) => !r.codeProject)
      .map(({ id, name, sourceId }) => ({ id, name, sourceId })),
  );
  await writeFile(
    path.join(out, "code/ui-market.json"),
    JSON.stringify({ files: marketFiles }),
  );
  const marketNotices = [
    "# Third-party notices\n\nLocked dependencies for Atlas UI Market.\n",
  ];
  for (const dir of (
    await packages(path.join(market, "node_modules"))
  ).sort()) {
    try {
      const pkg = JSON.parse(
        await readFile(path.join(dir, "package.json"), "utf8"),
      );
      marketNotices.push(
        `\n## ${pkg.name} ${pkg.version}\n\nLicense: ${typeof pkg.license === "string" ? pkg.license : JSON.stringify(pkg.license) || "See package license"}\n`,
      );
      for (const f of await readdir(dir))
        if (/^(license|licence|copying|ofl|notice)(\.|$|-)/i.test(f)) {
          try {
            marketNotices.push(
              "\n" + (await readFile(path.join(dir, f), "utf8")) + "\n",
            );
          } catch {}
        }
    } catch {}
  }
  const marketZip = archiver("zip", { zlib: { level: 6 } });
  const marketStream = createWriteStream(
    path.join(out, "downloads/ui-market.zip"),
  );
  const marketDone = new Promise((resolve, reject) => {
    marketStream.on("close", resolve);
    marketStream.on("error", reject);
    marketZip.on("error", reject);
  });
  marketZip.pipe(marketStream);
  for (const file of marketDelivery) {
    const rel = path.relative(market, file).split(path.sep).join("/");
    if (!Object.hasOwn(dawnFiles, rel) && !rel.endsWith(".tsbuildinfo"))
      marketZip.file(file, { name: "ui-market/" + rel });
  }
  marketZip.append(marketFiles["atlas-catalog.json"], {
    name: "ui-market/atlas-catalog.json",
  });
  marketZip.append(marketNotices.join(""), {
    name: "ui-market/THIRD_PARTY_NOTICES.md",
  });
  await marketZip.finalize();
  await marketDone;
  await writeFile(
    path.join(marketOut, "THIRD_PARTY_NOTICES.md"),
    marketNotices.join(""),
  );
  console.log(
    "Built independent UI Market previews, actual source manifest and runnable ZIP.",
  );

  // Per-resource source files are loaded independently; full manifests remain opt-in.
  await mkdir(path.join(out, "code/resources"), { recursive: true });
  await mkdir(path.join(out, "downloads/resources"), { recursive: true });
  async function createZip(file, manifest, notice) {
    const data = await sourceArchive(path.basename(file), manifest, notice);
    await writeFile(path.join(out, `downloads/${file}.zip`), data);
  }
  // In dev, keep each notice once. The request handler compresses only
  // the requested resource instead of rebuilding every ZIP on each keystroke.
  const deferred = new Map();
  const moments = await publishMoments(
    root,
    out,
    allowLists["ui-moments"],
    createZip,
  );
  const marketNotice = marketNotices.join("");
  const ai = await createAICatalog(out);
  for (const resource of resources) {
    const admin = resource.sourceId === "shadcn-admin";
    const { manifest, notice } =
      resource.codeProject === "ui-moments"
        ? moments(resource)
        : {
            manifest: resourceCode(
              resource,
              resource.sourceId === "dawnui"
                ? dawnFiles
                : admin
                  ? files
                  : marketFiles,
              admin ? "shadcn-admin" : "ui-market",
              admin ? {} : marketBinaryFiles,
            ),
            notice: admin ? noticeText : marketNotice,
          };
    const slug = `${resource.type}-${resource.id}`;
    addVariants(resource, manifest);
    await ai.add(resource, manifest);
    await writeFile(
      path.join(out, `code/resources/${slug}.json`),
      JSON.stringify(manifest),
    );
    if (deferResources) {
      if (!deferred.has(notice)) deferred.set(notice, []);
      deferred.get(notice).push(slug);
    } else await createZip("resources/" + slug, manifest, notice);
  }
  await ai.finish();
  await exportDesign(root, out);
  if (deferResources)
    await writeFile(
      path.join(out, ".resource-notices.json"),
      JSON.stringify([...deferred]),
    );
  console.log(
    "Built resource source manifests and file-set ZIPs with dependency closure and reuse notes.",
  );
}

// CLI worker used by the dev server: each generation loads a fresh catalog.
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  await generateDelivery(
    fileURLToPath(new URL("../", import.meta.url)),
    path.resolve(process.argv[2]),
    { deferResources: process.argv[3] === "--defer-resources" },
  );
}
