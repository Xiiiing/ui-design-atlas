// Based on guanmo-ai/ui-moments gallery/astryx/tools/build.mjs, MIT.
// Materialize editable TSX before compiling so Atlas delivers the exact templates it previews.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { officialShowcases } from "../showcases.mjs";
import { otherShowcases } from "../other.mjs";

const root = resolve(import.meta.dirname, "..");
const lockFile = resolve(root, "../../sources.lock.json");
const lock = JSON.parse(await readFile(lockFile, "utf8"));
const sha256 = (source) => createHash("sha256").update(source).digest("hex");
const check = process.argv.includes("--check");
const from = process.argv.indexOf("--from");
const cli =
  from > 0 && process.argv[from + 1] ? resolve(process.argv[from + 1]) : "";
if (!check && !cli)
  throw Error(
    "Regeneration requires --from <installed @astryxdesign/cli directory>.",
  );
// The CLI is only an upstream input. Users of the editable templates do
// not need its project scaffolding tools or their HTML parser dependencies.
const version = "0.7.17";
if (cli) {
  const pkg = JSON.parse(await readFile(join(cli, "package.json"), "utf8"));
  assert.equal(pkg.name, "@astryxdesign/cli");
  assert.equal(pkg.version, version);
}
const templateRoot = join(cli, "assets/templates/blocks/components") + sep;
const fillTemplatePlaceholders = cli
  ? (
      await import(
        pathToFileURL(
          join(cli, "foundation/discovery/template-placeholders.mjs"),
        )
      )
    ).fillTemplatePlaceholders
  : undefined;
const templates = {};
const localImages = new Map([
  ["light-home-square-1.png", "jelly-pad.jpg"],
  ["illustrative-horizontal-1.png", "tide-progress.jpg"],
  ["light-scene-horizontal-1.png", "magnet-grid.jpg"],
  ["moody-scene-horizontal-1.png", "tide-progress.jpg"],
  ["light-working-horizontal-1.png", "jelly-pad.jpg"],
  ["light-product-1.png", "jelly-pad.jpg"],
  ["building.png", "magnet-grid.jpg"],
]);
const posters = [
  "magnet-grid.jpg",
  "tide-progress.jpg",
  "jelly-pad.jpg",
  "hue-orbit.jpg",
  "magnet-grid.jpg",
];
const appShellCopy = [
  "Design library",
  "Browse shared components, check their states, and see where each pattern is used.",
];

function replaceAppShellCopy(contents, path) {
  const [folder, file] = relative(templateRoot, path).split(sep);
  if (folder !== "AppShell" || file !== "AppShellShowcase.tsx") return contents;
  const placeholder = /(<Text type="body">)\s*Lorem ipsum[\s\S]*?(<\/Text>)/;
  if (!placeholder.test(contents))
    throw new Error(`找不到 App Shell 的上游占位文案：${file}`);
  return contents
    .replace(">Page Content</Heading>", `>${appShellCopy[0]}</Heading>`)
    .replace(
      placeholder,
      (_match, open, close) => `${open}${appShellCopy[1]}${close}`,
    );
}

function localMedia(file) {
  if (file === "Nature-1.mp4") return "../media/ink-switch.mp4";
  if (file.startsWith("does-not-exist-")) return "data:image/png;base64,";
  if (file.startsWith("DATA-")) {
    const initials = file
      .replace(/^DATA-|-|\.png$/g, " ")
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join("");
    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dcd9ec"/><text x="32" y="39" text-anchor="middle" fill="#30264d" font-family="system-ui,sans-serif" font-size="22">${initials}</text></svg>`)}`;
  }
  const vertical = file.match(/^illustrative-vertical-([1-5])\.png$/);
  const image =
    localImages.get(file) ||
    (vertical && posters[Number(vertical[1]) - 1]) ||
    (file.startsWith("Neutral-") && "jelly-pad.jpg");
  if (!image) throw new Error(`未提供本地演示素材：${file}`);
  return `../media/${image}`;
}

const showcases = [...officialShowcases, ...otherShowcases];
assert.equal(showcases.length, 162);
if (check) {
  assert.equal(lock.cliVersion, version);
  assert.equal(Object.keys(lock.templates).length, showcases.length);
}
for (const [, , file] of showcases) {
  assert.match(file, /^[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.tsx$/);
  const local = join(root, "templates", file);
  if (check)
    assert.equal(
      sha256(await readFile(local)),
      lock.templates[file]?.prepared,
      file,
    );
  if (!cli) continue;
  const path = join(templateRoot, file);
  const upstream = await readFile(path, "utf8");
  let contents = replaceAppShellCopy(upstream, path)
    .replace(/\/template-assets\/([a-z0-9-]+\.(?:png|jpg|mp4))/gi, (_, file) =>
      localMedia(file),
    )
    .replace(/(\bplaceholder="[^"\s@]+@)company\.com(?=")/g, "$1example.com")
    .replace(/^\s*icon: 'https:\/\/[^']*favicon[^']*',\s*$/gm, "");
  contents = fillTemplatePlaceholders(contents).source;
  if (file.startsWith("Lightbox/"))
    contents = contents
      .replace("Coastal shoreline with ocean waves", "Magnetic dot grid")
      .replace(
        "A scenic coastline with waves rolling onto a sandy beach beneath a clear sky.",
        "UI Moments · Magnet Grid",
      );
  if (file.startsWith("Overlay/"))
    contents = contents.replace(
      'alt="Abstract landscape"',
      'alt="Magnetic dot grid"',
    );
  if (file === "ChatDictationButton/ChatDictationButtonShowcase.tsx") {
    // Leave dictation opt-in. Never log the transcript or submitted text.
    contents = contents
      .replace(/    onResult: text => \{[^}]+\},\n/, "")
      .replace(
        "onSubmit={v => console.log('Submit:', v)}",
        "onSubmit={() => {}}",
      )
      .replace(
        /Click the microphone[^.]+\.\s+Speech is transcribed into the\s+input\./,
        "Type a message or choose the microphone for browser speech recognition. Dictation requires microphone permission.",
      );
    assert.ok(
      !contents.includes("console.log") &&
        contents.includes("microphone permission"),
    );
  }

  templates[file] = { upstream: sha256(upstream), prepared: sha256(contents) };
  if (check) {
    assert.deepEqual(templates[file], lock.templates[file], file);
  } else {
    await mkdir(dirname(local), { recursive: true });
    await writeFile(local, contents);
  }
}
if (!check) {
  assert.equal(Object.keys(templates).length, showcases.length);
  await writeFile(
    lockFile,
    JSON.stringify({ ...lock, cliVersion: version, templates }, null, 2) + "\n",
  );
}
console.log(
  (check ? "Verified" : "Prepared") + " 162 pinned Astryx templates.",
);
