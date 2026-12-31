import { readFile, writeFile, realpath } from "node:fs/promises";
import path from "node:path";

// Export the actual CSS values, retaining var() references and the Chinese
// typography overrides. This is the Atlas shell theme, not a vendor palette.
export function designTokens(css) {
  const light = {},
    dark = {},
    zh = {};
  for (const [, selector, body] of css.matchAll(
    /(:root:lang\(zh\)|:root|html\[data-theme="dark"\])\s*\{([^{}]*)\}/g,
  )) {
    const group =
      selector === ":root" ? light : selector.startsWith("html") ? dark : zh;
    for (const [, name, value] of body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
      group[name] = value.trim();
  }
  if (!light["--canvas"] || !dark["--canvas"] || !zh["--display-weight"])
    throw Error("Incomplete shell theme export");
  return { light, dark: { ...light, ...dark }, "zh-CN": zh };
}

export async function exportDesign(root, out) {
  const boundary = await realpath(root);
  async function read(name) {
    const file = path.join(boundary, name);
    if ((await realpath(file)) !== file)
      throw Error("Unexpected design export symlink: " + name);
    return readFile(file, "utf8");
  }
  const css = await read("shell/theme.css");
  const design = await read("DESIGN.md");
  await writeFile(
    path.join(out, "ai/design-tokens.json"),
    JSON.stringify(designTokens(css), null, 2),
  );
  await writeFile(path.join(out, "ai/theme.css"), css);
  await writeFile(
    path.join(out, "ai/DESIGN.md"),
    design.replace("(shell/theme.css)", "(theme.css)"),
  );
  await writeFile(
    path.join(out, "ai/collection.html"),
    await read("scripts/collection.html"),
  );
}
