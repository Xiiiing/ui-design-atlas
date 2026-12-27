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

export async function scriptBudget(output, root, out) {
  const chunks = new Map(
    output
      .filter((file) => file.type === "chunk")
      .map((file) => [file.fileName, file]),
  );
  // Eager imports only. Never follow a nested dynamic import such as the
  // source inspector or the selection animation.
  function filesFor(source, shared = []) {
    const entry = output.find(
      (file) =>
        file.facadeModuleId &&
        path.resolve(file.facadeModuleId) === path.join(root, source),
    );
    if (!entry) throw Error(`Missing browser entry: ${source}`);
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
  const report = {
    tool: "Vite static imports + node:zlib gzip (default)",
    startup,
    controls,
    startupBytes: startup.reduce((total, file) => total + file.bytes, 0),
    startupGzip: sum(startup),
    totalGzip: sum(startup) + sum(controls),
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
  if (
    report.startupBytes > report.startupByteBudget ||
    report.startupGzip > report.startupBudget ||
    report.totalGzip > report.budget
  )
    throw Error(
      `Atlas scripts over budget: ${report.startupBytes} startup bytes, ${report.startupGzip} gzip, ${report.totalGzip} gzip including controls`,
    );
  console.log(
    `Main document scripts: ${report.startupGzip} gzip bytes before controls, ${report.totalGzip} including controls (budget ${report.budget}).`,
  );
  return report;
}
