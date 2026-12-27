import { writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import path from "node:path";

// The hash is available to the browser but not to the static host.
const routes = {
  home: ["home", "designs"],
  viewer: ["component", "block", "page", "case"],
  "guidance-views": ["prompts", "guidance", "tools", "compose"],
  "info-views": ["resources", "guide"],
  "saved-content": ["favorites"],
};

export async function scriptBudget(output, root, out, catalog) {
  const chunks = new Map(
    output
      .filter((file) => file.type === "chunk")
      .map((file) => [file.fileName, file]),
  );
  // Eager imports only. Never follow a nested dynamic import such as the
  // source inspector or the selection animation.
  function filesFor(source, shared = []) {
    const id = path.join(root, source);
    const entry = source === "app.js"
      ? chunks.get("atlas-shell.js")
      : output.find((file) => file.facadeModuleId && path.resolve(file.facadeModuleId) === id);
    if (!entry) throw Error(`Missing browser entry: ${source}`);
    if (source === "app.js" && !entry.moduleIds.includes(id))
      throw Error("atlas-shell.js must contain the application entry");
    const seen = new Set(shared);
    const files = [];
    function visit(name) {
      if (seen.has(name)) return;
      seen.add(name);
      files.push(name);
      chunks.get(name).imports.forEach(visit);
    }
    visit(entry.fileName);
    return files;
  }

  function measure(file) {
    const bytes = Buffer.from(chunks.get(file).code);
    return { file, bytes: bytes.length, gzip: gzipSync(bytes).length };
  }
  const core = filesFor("app.js");
  const startup = core.map(measure);
  const controls = filesFor("shell/controls.tsx", core).map(measure);
  const sum = (files) => files.reduce((total, file) => total + file.gzip, 0);
  // Keep the same budgets when moving data out of the script. Count the
  // catalog even though the browser receives it inside the HTML response.
  const inlineCatalog = {
    bytes: Buffer.byteLength(catalog),
    gzip: gzipSync(catalog).length,
  };
  const report = {
    tool: "Vite static imports + node:zlib gzip (default)",
    startup,
    controls,
    inlineCatalog,
    startupBytes: startup.reduce((total, file) => total + file.bytes, 0),
    startupGzip: sum(startup),
    totalGzip: sum(startup) + sum(controls),
    scriptBudget: 40_000,
    startupByteBudget: 200_000,
    startupBudget: 65_000,
    budget: 170_000,
    routes: Object.entries(routes).map(([name, views]) => {
      const files = filesFor(`atlas/${name}.js`, core);
      const styles = new Set();
      for (const file of files)
        for (const style of chunks.get(file).viteMetadata?.importedCss || [])
          styles.add(style);
      return { views, files, ...(styles.size && { styles: [...styles] }) };
    }),
  };
  await writeFile(
    path.join(out, "script-budget.json"),
    JSON.stringify(report, null, 2),
  );
  const bytes = report.startupBytes + inlineCatalog.bytes;
  const gzip = report.startupGzip + inlineCatalog.gzip;
  const total = report.totalGzip + inlineCatalog.gzip;
  if (
    report.startupGzip > report.scriptBudget ||
    bytes > report.startupByteBudget ||
    gzip > report.startupBudget ||
    total > report.budget
  )
    throw Error(
      `Atlas over budget: ${report.startupGzip} script gzip, ${bytes} startup bytes including catalog, ${gzip} gzip, ${total} gzip with controls`,
    );
  console.log(
    `Main document scripts: ${report.startupGzip} gzip bytes plus ${inlineCatalog.gzip} inline catalog, ${total} including controls (budget ${report.budget}).`,
  );
  return report;
}
