import test from "node:test";
import assert from "node:assert/strict";
import { tasks, reusePrompt } from "../../atlas/reuse-prompts.js";
import { listedResources } from "../../catalog.js";

test("Each task uses the selected locale and preserves original copy without overrides", () => {
  for (const r of listedResources)
    for (const lang of ["zh-CN", "en"]) {
      const prompts = Object.keys(tasks).map((task) =>
        reusePrompt(r, lang, task),
      );
      assert.equal(new Set(prompts).size, 6, r.id);
      assert.equal(reusePrompt(r, lang, "current"), r.prompt[lang]);
      assert.equal(reusePrompt(r, lang, "style"), r.stylePrompt[lang]);
      const constrained = reusePrompt(r, lang, "port", {
        stack: "Vue 3",
        motion: "minimal",
      });
      assert.ok(
        constrained.includes("Vue 3") && constrained.includes("minimal"),
      );
    }
});
