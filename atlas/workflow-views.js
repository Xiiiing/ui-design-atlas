// @ts-check
import { findResource, getCase } from "../catalog.js";
import { icon } from "../icons.js";
import { coverURL, key } from "./resource-views.js";
import { escapeHTML as esc } from "./html.js";
import { platforms } from "./library-classification.js";

const workflows = {
  web: {
    id: "bloom",
    components: ["bloom-card", "bloom-dialog"],
  },
  desktop: {
    id: "shadcn-admin",
    components: [
      "shadcn-admin-sidebar",
      "shadcn-admin-task-table",
      "shadcn-admin-task-drawer",
    ],
  },
  mobile: {
    id: "screenbench-pureai",
    components: [
      "bencho-context-meter",
      "libraries-thinking-orb",
      "beui-expandable-tabs",
    ],
  },
};

/** @param {import("./types").BaseDependencies} dependencies @param {string} platform @param {import("./types").Theme} theme */
export function workflowView({ href, l, t }, platform, theme) {
  const workflow = workflows[/** @type {keyof typeof workflows} */ (platform)];
  const system = workflow && getCase(workflow.id);
  if (!system) return "";
  const components = workflow.components.map((id) =>
    findResource(id, "component"),
  );
  const caseLink = href("case", system.id);
  return `<section class="scenario-workflow" data-workflow="${system.id}" aria-labelledby="workflow-title">
    <div class="workflow-header"><div>
      <p>${t(...platforms[platform])} · ${t("完整流程", "Example flow")}</p>
      <h2 id="workflow-title">${esc(l(system.name))}</h2>
      <p>${esc(l(system.description))}</p>
    </div><a class="button" href="${caseLink}" data-open="${key(system)}" data-workflow-link="${system.id}">${t("体验完整案例", "Open full example")} ${icon("arrow-up-right")}</a></div>
    <ol class="workflow-screens">${system.pages
      .slice(0, 4)
      .map((page) => {
        const resource = findResource(page.id, "page");
        if (!resource) return "";
        return `<li><a href="${href("case", system.id, { page: page.key })}" data-open="${key(system)}" data-case-page="${page.key}" data-workflow-link="${page.id}"><img data-cover="${esc(resource.cover)}" src="${coverURL(resource.cover, theme)}" alt="" width="${resource.preview.width}" height="${resource.preview.height}" loading="lazy"><span>${esc(l(page.name))}${icon("arrow-up-right")}</span></a></li>`;
      })
      .join("")}</ol>
    <div class="workflow-components"><h3>${platform === "mobile" ? t("可搭配组件", "Components to pair") : t("案例中的组件", "Components in this example")}</h3>
    ${components.map((resource) => (resource ? `<a href="${href(resource.type, resource.id)}" data-open="${key(resource)}" data-workflow-link="${resource.id}">${esc(l(resource.name))}${icon("arrow-up-right")}</a>` : "")).join("")}</div>
  </section>`;
}
