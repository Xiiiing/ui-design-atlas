import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { gallery } from "../examples/ui-moments/src/catalog.mjs";
import { deliveryFiles } from "./delivery-files.mjs";
import { imports, localFile } from "./resource-code.mjs";

const projects = new Map(gallery.map((item) => [item.id, item]));
const projectRoot = (root) => path.join(root, "examples/ui-moments");

export function buildMoments(root) {
  const cwd = projectRoot(root);
  const result = spawnSync("npm", ["run", "build"], { cwd, stdio: "inherit" });
  if (result.status !== 0)
    throw Error(
      "UI Moments build failed. Run npm run setup:examples to install its locked dependencies.",
    );
  return path.join(cwd, "dist");
}

export async function checkMoments(root, resources, commit) {
  const cwd = projectRoot(root);
  const lock = JSON.parse(
    await readFile(path.join(cwd, "sources.lock.json"), "utf8"),
  );
  assert.equal(lock.commit, commit, "UI Moments pin");
  for (const [file, hash] of Object.entries(lock.files)) {
    const bytes = await readFile(path.join(cwd, file));
    assert.equal(createHash("sha256").update(bytes).digest("hex"), hash, file);
  }
  const sync = spawnSync(
    process.execPath,
    ["gallery/astryx/tools/sync-showcases.mjs", "--check"],
    { cwd, encoding: "utf8" },
  );
  assert.equal(sync.status, 0, sync.stderr);
  const entries = resources.filter((r) => r.codeProject === "ui-moments");
  assert.equal(gallery.length, 271);
  assert.equal(projects.size, gallery.length);
  const grouped = Map.groupBy(gallery, (item) => item.source);
  assert.equal(grouped.get("gallery/fluent-ui")?.length, 51);
  assert.equal(grouped.get("gallery/astryx")?.length, 165);
  assert.equal(grouped.get("gallery/astryx/experimental")?.length, 55);
  assert.equal(entries.length, projects.size);
  assert.equal(
    resources.filter((r) => r.libraryIds.includes("ui-moments")).length,
    325,
  );
  for (const r of entries) {
    const item = projects.get(r.id);
    assert.ok(item, r.id);
    assert.equal(r.preview.url, "./examples/ui-moments/" + item.url, r.id);
    assert.equal(r.files[0], item.file, r.id);
    assert.ok(r.libraryIds.includes(item.library), r.id);
    assert.equal(r.libraryVersions[item.library], item.version, r.id);
    assert.equal(
      r.originalUrl,
      "https://guanmo-ai.github.io/ui-moments/#" + item.work.id,
      r.id,
    );
    assert.equal(
      r.sourceUrl,
      item.work.sourceHref ||
        `${lock.repo}/blob/${commit}/${item.work.sourcePath}`,
      r.id,
    );
    for (const license of item.licenses)
      assert.ok(r.supportFiles.includes(license), r.id);
  }
  console.log(
    "Verified 51 Fluent UI, 165 stable Astryx and 55 experimental Astryx examples against UI Moments.",
  );
}

const instructions = {
  "zh-CN": [
    "下载并解压完整项目 ZIP 后，在项目根目录运行下方命令。三个演示环境按各自的锁文件安装。在本地目录页可查找示例英文名或标识。",
  ],
  en: [
    "Extract the full project ZIP. Run the commands below at its root to install the three locked environments. Find the demo by its original English title or ID on the local index.",
  ],
};
const install = "npm run setup\nnpm run dev";

// Full project downloads contain the same reviewed inputs as the local build.
// Resource ZIPs contain just the selected source, local imports, media and notices.
export async function publishMoments(root, out, allowed, createZip) {
  const cwd = projectRoot(root);
  if (!Array.isArray(allowed))
    throw Error("Missing UI Moments delivery allowlist");
  const files = {},
    binaryFiles = {};
  for (const file of await deliveryFiles(cwd, allowed)) {
    const name = path.relative(cwd, file).split(path.sep).join("/");
    const bytes = await readFile(file);
    if (/\.(?:mp4|jpg)$/.test(name))
      binaryFiles[name] = bytes.toString("base64");
    else files[name] = bytes.toString();
  }
  const notices = {};
  for (const { notices: file } of gallery) {
    if (!Object.hasOwn(notices, file))
      notices[file] = await readFile(path.join(cwd, file), "utf8");
  }
  const index = Object.fromEntries(
    gallery.map(({ id, file, work, url }) => [
      id,
      { title: work.en, file, entry: work.sourceEntry, url },
    ]),
  );
  files["atlas-catalog.json"] = JSON.stringify(index, null, 2);
  const manifest = { project: "ui-moments", files, instructions, install };
  await writeFile(
    path.join(out, "code/ui-moments.json"),
    JSON.stringify(manifest),
  );
  await createZip(
    "ui-moments",
    { ...manifest, binaryFiles },
    Object.values(notices).join("\n\n"),
  );

  return (resource) => {
    const item = projects.get(resource.id);
    const { file, work, source, url } = item;
    const text = {},
      media = {};
    const visit = (name) => {
      if (Object.hasOwn(text, name)) return;
      if (Object.hasOwn(binaryFiles, name)) {
        media[name] = binaryFiles[name];
        return;
      }
      if (!Object.hasOwn(files, name))
        throw Error(`Missing UI Moments file: ${name}`);
      text[name] = files[name];
      for (const specifier of imports(name, text[name])) {
        const dependency = localFile(name, specifier, files);
        if (dependency) visit(dependency);
      }
    };
    for (const name of [...resource.files, ...resource.supportFiles])
      visit(name);
    const directURL = "http://127.0.0.1:4180/" + url + "&theme=light";
    const legacy = work.credit.url.includes("/deprecated/");
    const demo = {
      "zh-CN": [
        ...(legacy ? resource.rules["zh-CN"] : []),
        `入口为 ${file}，对应 ${work.sourceEntry}。保留随附的样式、主题和许可。${source.endsWith("/experimental") ? "这是实验版 Storybook 示例，数据和导入路径由项目构建脚本适配。" : ""}`,
        ...instructions["zh-CN"],
        directURL,
      ],
      en: [
        ...(legacy ? resource.rules.en : []),
        `Use ${work.sourceEntry} in ${file}. Keep the styles, provider and licenses.${source.endsWith("/experimental") ? " The build adapter supplies local data and resolves imports for this experimental Storybook story." : ""}`,
        ...instructions.en,
        directURL,
      ],
    };
    const dependency = JSON.parse(text[source + "/package.json"]);
    const dependencies = { ...dependency.dependencies };
    for (const name of ["@heroicons/react", "lucide-react"])
      if (dependency.devDependencies?.[name] && text[file].includes(name))
        dependencies[name] = dependency.devDependencies[name];
    text["ATLAS-REUSE.md"] =
      [
        `# ${resource.name["zh-CN"]} / ${resource.name.en}`,
        ...demo["zh-CN"],
        ...demo.en,
        "```sh\n" + install + "\n```",
        resource.sourceUrl,
        work.credit.url,
        work.credit.note,
      ].join("\n\n") + "\n";
    return {
      manifest: {
        resourceId: item.id,
        project: "ui-moments",
        entryFiles: resource.files,
        instructions: demo,
        install,
        dependencies,
        files: text,
        ...(Object.keys(media).length ? { binaryFiles: media } : {}),
      },
      notice: notices[item.notices],
    };
  };
}
