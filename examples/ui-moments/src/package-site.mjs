import {
  mkdir,
  readdir,
  readFile,
  realpath,
  rm,
  writeFile,
} from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { gallery } from "./catalog.mjs";
const root = await realpath(resolve(import.meta.dirname, ".."));
const output = join(root, "dist");
await rm(output, { recursive: true, force: true });
async function copy(source, target = source, transform) {
  const file = await realpath(join(root, source));
  if (
    !file.startsWith(root + sep) ||
    (source !== target && target.includes(".."))
  )
    throw Error("Invalid gallery asset " + source);
  const bytes = await readFile(file);
  const destination = join(output, target);
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, transform ? transform(bytes.toString()) : bytes);
}

await copy("assets/embed.js");
await copy("src/bridge.js", "assets/bridge.js");
await copy("src/bridge.css", "assets/bridge.css");
await copy("LICENSE");
for (const asset of [
  "hue-orbit.jpg",
  "ink-switch.mp4",
  "jelly-pad.jpg",
  "magnet-grid.jpg",
  "tide-progress.jpg",
]) {
  await copy("gallery/astryx/media/" + asset);
}
for (const [folder, family, base] of [
  ["gallery/fluent-ui/dist", "fluent", "../../.."],
  ["gallery/astryx/dist", "astryx", "../../.."],
  ["gallery/astryx/experimental/dist", "astryx", "../../../.."],
]) {
  // Astryx keeps old chunks on disk. Only publish the current build's outputs.
  const files =
    family === "fluent"
      ? [
          "THIRD_PARTY_LICENSES.md",
          ...(await readdir(join(root, folder, "assets"))).map(
            (name) => "assets/" + name,
          ),
        ]
      : JSON.parse(await readFile(join(root, folder, "assets.json"), "utf8"));
  for (const file of files) {
    if (file === "index.html") continue;
    if (!/^(?:(?:assets|chunks)\/)?[\w.-]+\.(?:js|css|txt|md)$/.test(file))
      throw Error("Unexpected gallery artifact " + file);
    await copy(`${folder}/${file}`);
  }
  const entry = folder + "/index.html";
  await copy(entry, entry, (html) =>
    html
      .replace(
        "<head>",
        `<head>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="${base}/assets/bridge.css">
  <script src="${base}/assets/bridge.js" data-family="${family}"></script>`,
      )
      .replace("<body>", '<body id="root">'),
  );
}

// Landing page for the downloadable project. Catalog strings are text only.
const links = gallery.map(({ id, work, url }) => {
  const label = (work.library.name + " · " + work.en)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;");
  return `<li><a href="./${url.replaceAll("&", "&amp;")}&amp;theme=light">${label}</a><small>${id}</small></li>`;
});
await writeFile(
  join(output, "index.html"),
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>UI Moments · React</title><style>body{max-width:80rem;padding:1.5rem;margin:auto;font:16px/1.5 system-ui;color:#222;background:#fafafa}ul{columns:22rem;padding:0;list-style:none}li{break-inside:avoid;padding:0 0 1rem}a{color:#253463}small{display:block;color:#595961;overflow-wrap:anywhere}</style>
<h1>UI Moments · React</h1><ul>${links.join("\n")}</ul></html>`,
);
