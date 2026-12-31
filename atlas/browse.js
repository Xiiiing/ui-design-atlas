// @ts-check
import { element, maybe, all } from "./dom.js";
import { reconcileResults } from "./results.js";
import * as workbench from "./component-workbench.js";
import {
  sourceProjects,
  resources,
  discovery,
  libraries,
  resourceSource,
  loadDescriptions,
  needsDescriptions,
} from "../catalog.js";
import { key, types } from "./resource-views.js";
import { icon } from "../icons.js";
import { escapeHTML as esc } from "./html.js";
import { categories, interactions, visualStyles } from "../resource-tags.js";
import taxonomy from "../content/taxonomy.json" with { type: "json" };
import {
  filterResources,
  facetCounts,
  countFacet,
  selections,
  modeTypes,
  comparisonFor,
  comparisons,
  sharedTrial,
} from "./filter-model.js";
import {
  componentPurposes,
  componentKinds,
  designScopes,
  designScope,
  isGallery,
  platforms,
} from "./library-classification.js";
import { parse } from "./navigation.js";

/** @param {import("./types").BaseDependencies & {card:import("./types").Card;saveButton:(resource:import("./types").Resource)=>string;observeCards:()=>void;extraSaved:(values:Record<string,string>,domain:string)=>{count:number;html:string;counts:Record<string,number>}}} dependencies */
export function createBrowse({
  appState,
  t,
  card,
  saveButton,
  href,
  l,
  observeCards,
  extraSaved,
}) {
  /** @type {Record<string,[string,string]>} */
  const viewModes = {
    explore: ["全部", "All"],
    motion: ["动效", "Motion"],
    components: ["组件", "Components"],
    blocks: ["区块", "Blocks"],
    pages: ["页面", "Pages"],
    cases: ["完整案例", "Systems"],
  };

  const order = ["component", "block", "page", "case"];
  /** @type {typeof import("./home.js").mountHome|undefined} */
  let mountExhibit;
  /** @type {(() => void)|undefined} */
  let disposeExhibit;
  const classificationLabels = { category: categories, visual: visualStyles };
  /** @type {Record<string,[string,string]>} */
  const classificationNames = {
    category: ["用途", "Purpose"],
    visual: ["风格", "Style"],
  };
  /** @param {string} facet */
  const countsFor = (facet) =>
    facetCounts(
      resources,
      appState.route,
      appState.favorites,
      currentValues(),
      facet,
    );
  function activeMode() {
    return appState.route.view === "favorites"
      ? Object.keys(modeTypes).find(
          (mode) => modeTypes[mode] === appState.route.params.get("type"),
        ) || "explore"
      : appState.route.view;
  }
  /** @param {string} mode */
  function modeURL(mode) {
    const params = Object.fromEntries(appState.route.params);
    if (mode !== "explore" && mode !== "components") delete params.compare;
    if (appState.route.view !== "favorites") return href(mode, "", params);
    if (modeTypes[mode]) params.type = modeTypes[mode];
    else delete params.type;
    return href("favorites", "", params);
  }
  /** @param {Map<string,number>} counts @param {string} v */
  function typeCount(counts, v) {
    return counts.get(v === "explore" ? "all" : modeTypes[v]) || 0;
  }
  function currentValues() {
    return maybe("#filters")
      ? formValues()
      : Object.fromEntries(appState.route.params);
  }

  /** @param {import("./types").Resource[]} items @param {string} type @param {string} title */
  function resultGroup(items, type, title) {
    return `<section class="resource-group" data-type="${type}"><h2>${title}</h2><div class="market-grid comparison-grid comparison-${type}">${items.map(card).join("")}</div></section>`;
  }
  /** @param {Record<string,string>} values */
  function comparisonNav(values) {
    const links = comparisons.map(({ id, category, zh, en }) => {
      const params = {
        category,
        compare: id,
        ...(selections(values.visual).length ? { visual: values.visual } : {}),
        ...(selections(values.style).length ? { style: values.style } : {}),
      };
      return `<a href="${href(appState.route.view, "", params)}" ${values.compare === id ? 'aria-current="page"' : ""}>${t(zh, en)}</a>`;
    });
    return `<nav class="style-comparisons" aria-label="${t("对照组件", "Compare patterns")}">${links.join("")}</nav>`;
  }

  /** @param {import("./types").Resource[]} items @param {string} layout */
  function resultGroups(items, layout) {
    if (layout === "library")
      return resultGroup(items, layout, t("组件列表", "Components"));
    if (layout === "mixed")
      return resultGroup(items, layout, t("全部资源", "All resources"));
    if (layout === "styles")
      return resultGroup(items, layout, t("风格对照", "Style comparison"));
    if (layout === "search")
      return resultGroup(items, layout, t("搜索结果", "Search results"));
    return order
      .map((type) => {
        const group = items.filter((r) => r.type === type);
        return group.length ? resultGroup(group, type, t(...types[type])) : "";
      })
      .join("");
  }

  /** @param {string} name @param {string} label @param {[string,string][]} entries */
  function selectFilter(name, label, entries) {
    const selected = selections(appState.route.params.get(name));
    return `<fieldset class="facet-group" data-facet="${name}"><legend>${label}</legend>${entries.map(([v, label]) => `<label><input type="checkbox" name="${name}" value="${v}" ${selected.includes(v) ? "checked" : ""}>${esc(label)} <span data-facet-count></span></label>`).join("")}</fieldset>`;
  }
  /** @param {"category"|"visual"} name @param {[string,string]} allLabels */
  function classification(name, allLabels) {
    const value = appState.route.params.get(name) || "all";
    const selected = selections(value);
    const counts = countsFor(name);
    return `<input type="hidden" name="${name}" value="${esc(value)}"><fieldset id="facet-${name}" class="classification-facet" hidden><legend class="sr-only">${t(...classificationNames[name])}</legend><div class="classification-options${name === "category" ? " category-strip" : ""}">${Object.entries(
      { all: allLabels, ...classificationLabels[name] },
    )
      .map(([id, labels]) => {
        const count = counts.get(id) || 0;
        const pressed = id === "all" ? !selected.length : selected.includes(id);
        return `<button type="button" data-${name}="${id}" aria-pressed="${pressed}" ${id !== "all" && !pressed && !count ? "disabled" : ""}>${t(...labels)}<span>${count}</span></button>`;
      })
      .join("")}</div></fieldset>`;
  }
  function galleryChoices() {
    const designs = appState.route.view === "designs";
    const facet = designs ? "scope" : "purpose";
    const active = appState.route.params.get(facet) || "all";
    const entries = { all: ["全部", "All"], ...(designs ? designScopes : componentPurposes) };
    return `<input type="hidden" name="${facet}" value="${esc(active)}"><div class="gallery-choice-strip" data-shell-group data-shell-key="gallery-${facet}" role="group" aria-label="${designs ? t("界面范围", "Design scope") : t("组件用途", "Component purpose")}">${Object.entries(entries).map(([id, label]) => `<button type="button" data-gallery-choice="${id}" data-gallery-facet="${facet}" aria-pressed="${active === id}">${t(label[0], label[1])}</button>`).join("")}</div>`;
  }
  function platformChoices() {
    const requested = appState.route.params.get("platform") || "";
    const active = Object.hasOwn(platforms, requested) ? requested : "all";
    const buttons = Object.entries({
      all: ["全部场景", "All"],
      ...platforms,
    }).map(([id, [zh, en]]) =>
      `<button type="button" data-platform-choice="${id}" aria-pressed="${active === id}">${t(zh, en)}</button>`,
    );
    return `<input type="hidden" name="platform" value="${active}"><div class="platform-choices" role="group" aria-label="${t("使用场景", "Target platform")}">${buttons.join("")}</div>`;
  }
  function savedDomain() {
    const value = appState.route.params.get("domain");
    return value === "guidance" || value === "tool" || value === "ui"
      ? value
      : [
            "type",
            "category",
            "library",
            "visual",
            "technology",
            "project",
            "motion",
            "interaction",
            "source",
            "style",
            "audience",
            "platform",
            "collection",
          ].some((key) => {
            const value = appState.route.params.get(key);
            return value && value !== "all";
          })
        ? "ui"
        : "all";
  }
  function savedContentOnly() {
    return (
      appState.route.view === "favorites" &&
      (["guidance", "tool"].includes(savedDomain()) ||
        (savedDomain() === "all" &&
          [...appState.favorites].some((key) => /^(guidance|tool):/.test(key))))
    );
  }
  function savedDomains() {
    if (appState.route.view !== "favorites") return "";
    return `<nav class="saved-domains" aria-label="${t("收藏范围", "Saved content scope")}">${Object.entries(
      {
        all: ["全部内容", "All content"],
        ui: ["界面", "Interfaces"],
        guidance: ["设计指导", "Guidance"],
        tool: ["资源导航", "Directory"],
      },
    )
      .map(
        ([domain, labels]) =>
          `<a data-saved-domain="${domain}" class="${savedDomain() === domain ? "active" : ""}" href="${href("favorites", "", { ...(domain !== "all" ? { domain } : {}), ...(appState.route.params.get("q") ? { q: appState.route.params.get("q") || "" } : {}) })}">${t(labels[0], labels[1])} <span></span></a>`,
      )
      .join("")}</nav>`;
  }
  /** @param {string} scope */
  function aiButton(scope) {
    return `<button type="button" class="button ai-trigger" data-ai="${scope}">${t("分享给 AI", "Share with AI")}</button>`;
  }
  function browseIntro() {
    const collection = discovery.collections.find(
      (c) => c.id === appState.route.params.get("collection"),
    );
    const favorite = appState.route.view === "favorites";
    const share = aiButton(favorite ? "saved" : "results");
    return `<section class="market-intro browse-intro"><div><h1>${favorite ? t("我的收藏", "Saved resources") : collection ? esc(l(collection.name)) : t("界面资源库", "Interface library")}</h1></div>${favorite ? `<div class="button-row">${share}<button class="button" data-export-favorites>${t("导出收藏", "Export saved")}</button><button type="button" class="button" data-import-favorites>${t("导入收藏", "Import saved")}</button><input type="file" hidden id="import-favorites" accept=".json"></div>` : share}</section>`;
  }

  function kindPicker() {
    const label = t("组件类型", "Component type");
    const kinds = { all: ["全部类型", "All types"], ...componentKinds };
    return `<div class="kind-picker" role="group" aria-label="${label}">
      ${Object.entries(kinds).map(([id, names]) =>
        `<button type="button" data-kind="${id}" data-gallery-facet="kind" aria-controls="results">
          ${icon(id === "all" ? "grid-2x2" : id === "search" ? "search" : "kind-" + id)}${t(names[0], names[1])}<span aria-hidden="true"></span>
        </button>`).join("")}
    </div>`;
  }

  function listing() {
    const results = '<div id="results" class="browse-results" aria-live="polite"></div>';
    return `${isGallery(appState.route.view) ? "" : browseIntro()}${savedDomains()}<section class="market-collection" id="collection">${browseFilters()}${appState.route.view === "library" ? kindPicker() : ""}${results}</section>`;
  }

  function browseFilters() {
    const collection = discovery.collections.find(
      (c) => c.id === appState.route.params.get("collection"),
    );
    const expanded = (appState.browseFiltersExpanded ??= [
      ...(appState.route.view === "library" ? [] : ["library"]),
      "technology",
      "project",
      "motion",
      "interaction",
      "style",
      "source",
      "audience",
    ].some((k) => appState.route.params.has(k)));
    const contentOnly = savedContentOnly();
    const gallery = isGallery(appState.route.view);
    const library = appState.route.view === "library";
    const typeCounts = gallery ? new Map() : countsFor("type");
    const kind = appState.route.params.get("kind") || "";
    const searchLabel = appState.route.view === "favorites"
      ? t("搜索收藏", "Search saved")
      : appState.route.view === "library"
        ? t("搜索组件", "Search components")
        : t("搜索界面", "Search interfaces");
    const search = `<label class="market-search">${icon("search")}<input name="q" type="search" aria-label="${library || appState.route.view === "favorites" ? searchLabel : t("搜索 UI", "Search UI")}" placeholder="${library ? t("搜索组件", "Search UI") : searchLabel}" value="${esc(appState.route.params.get("q") || "")}"><button class="icon-button" type="submit" aria-label="${t("搜索", "Search")}">${icon("arrow-right")}</button></label>`;
    const filter = `<div class="catalog-facets"><button type="button" class="button advanced-filters-toggle" data-advanced-filters aria-controls="${library ? "library-browse-tools " : ""}advanced-filters" aria-expanded="${expanded}" aria-label="${t("更多筛选", "More filters")}">${icon("sliders-horizontal")}${t("筛选", "Filters")}</button></div>`;
    const legacyTypes = () => `<nav class="market-tabs" data-shell-group data-shell-key="market-types" aria-label="${t("资源类型", "Resource types")}">${Object.entries(viewModes).map(([v, labels]) => `<a href="${modeURL(v)}" data-market-mode="${v}" class="${activeMode() === v ? "active" : ""}" ${activeMode() === v ? 'aria-current="page"' : ""}>${t(...labels)}<span>${typeCount(typeCounts, v)}</span></a>`).join("")}</nav>`;
    const galleryFilters = () => `${library
      ? `<header class="gallery-heading library-intro"><div class="library-title"><h1></h1><a></a>${aiButton("results")}</div><div class="library-query">${search}<div class="library-search-suggestions"></div></div>${filter}</header>
      <div class="library-browse-tools" id="library-browse-tools"><p class="compare-description">${t("并排试用不同作品，比较细节与交互。", "Try components side by side and compare their interactions.")}</p><div class="gallery-toolbar">${galleryChoices()}</div>
      <div class="gallery-topline">${platformChoices()}</div></div>`
      : `<header class="gallery-heading"><h1>${t("界面设计", "Interface design")}</h1><p>${t("按平台浏览单页界面和多屏流程。", "Browse individual screens and complete flows by platform.")}</p>${aiButton("results")}</header>
      <div class="gallery-topline">${platformChoices()}<div class="gallery-search-tools">${search}${filter}</div></div>
      <div class="gallery-toolbar">${galleryChoices()}</div>`}`;
    return `<form id="filters" class="market-filters${contentOnly ? " content-only-filters" : ""}" data-expanded="${expanded}">${appState.route.view === "favorites" ? `<input type="hidden" name="domain" value="${savedDomain()}">` : ""}
  ${gallery ? galleryFilters() : `<div class="catalog-toolbar">${legacyTypes()}${search}${filter}</div>`}
  ${!gallery && appState.route.params.has("platform") ? `<input type="hidden" name="platform" value="${esc(appState.route.params.get("platform") || "")}">` : ""}
  ${appState.route.view === "library" ? `<input type="hidden" name="kind" value="${Object.hasOwn(componentKinds, kind) ? esc(kind) : "all"}"><input type="hidden" name="demo" value="${esc(appState.route.params.get("demo") || "")}">` : ""}
  ${collection ? `<input type="hidden" name="collection" value="${collection.id}">` : ""}
  <input type="hidden" name="compare" value="${esc(appState.route.params.get("compare") || "")}">
  <div class="classification-tools"${gallery ? ' data-gallery-refinements' : ""}>${Object.entries(classificationNames)
    .map(
      ([name, label]) =>
        `<button type="button" class="button" data-classification="${name}" aria-controls="facet-${name}" aria-expanded="false">${t(...label)} · <span></span>${icon("chevron-right")}</button>`,
    )
    .join("")}
  <button type="button" class="button" data-compare-cards aria-pressed="false" hidden>${t("对比卡片风格", "Compare card styles")}</button></div>
  ${classification("category", ["全部用途", "All purposes"])}
  ${classification("visual", ["全部风格", "All styles"])}
  <div class="filter-options-row"><div class="active-filters" id="active-filters" aria-label="${t("已选条件", "Selected filters")}"></div></div>
  <div class="advanced-filters" id="advanced-filters"><fieldset class="facet-group collection-shortcuts"><legend>${t("主题合集", "Collections")}</legend>${discovery.collections.map((c) => `<a class="text-link" href="${href("explore", "", { collection: c.id })}">${esc(l(c.name))}${icon("arrow-up-right")}</a>`).join("")}</fieldset>${selectFilter(
    "library",
    t("组件库", "Libraries"),
    Object.values(libraries).map((x) => [x.id, x.name]),
  )}${selectFilter(
    "project",
    t("来源项目", "Source projects"),
    Object.values(sourceProjects).map((x) => [x.id, l(x.name)]),
  )}${selectFilter(
    "technology",
    t("实现技术", "Technology"),
    Object.entries(taxonomy.technologies).map(([id, labels]) => [
      id,
      t(labels[0], labels[1]),
    ]),
  )}${selectFilter("motion", t("动效能力", "Motion capability"), [
    ["yes", t("含动效", "Animated")],
    ["no", t("无动效", "Static")],
  ])}${selectFilter(
    "interaction",
    t("交互方式", "Interaction"),
    Object.entries(interactions).map(([id, labels]) => [
      id,
      t(labels[0], labels[1]),
    ]),
  )}${selectFilter(
    "source",
    t("全部来源", "All sources"),
    Object.entries(taxonomy.provenance).map(([id, labels]) => [
      id,
      t(labels[0], labels[1]),
    ]),
  )}${["style", "audience"]
    .filter((name) => appState.route.params.has(name))
    .map(
      (name) =>
        `<input type="hidden" name="${name}" value="${esc(appState.route.params.get(name) || "")}">`,
    )
    .join("")}</div>
  </form>`;
  }

  function formValues() {
    /** @type {Record<string,string>} */
    const values = {};
    for (const [name, value] of new FormData(element("#filters")))
      values[name] = values[name]
        ? values[name] + "," + String(value)
        : String(value);
    return values;
  }

  function updateFilterChips() {
    const form = maybe("#filters");
    if (!form) return;
    const values = formValues();
    /** @type {Record<string,string>} */
    const labels = {
      q: t("搜索", "Search"),
      kind: t("类型", "Type"),
      category: t("分类", "Category"),
      purpose: t("用途", "Purpose"),
      scope: t("范围", "Scope"),
      platform: t("场景", "Platform"),
      library: t("组件库", "Library"),
      interaction: t("交互", "Interaction"),
      visual: t("风格", "Style"),
      technology: t("技术", "Technology"),
      motion: t("动效", "Motion"),
      style: t("风格", "Style"),
      source: t("来源", "Source"),
      project: t("来源项目", "Source project"),
      audience: t("场景", "Audience"),
      collection: t("主题", "Collection"),
    };
    const chips = Object.entries(values)
      .flatMap(([name, value]) =>
        (name === "q" ? [value] : selections(value)).map((v) => [name, v]),
      )
      .filter(
        ([name, v]) =>
          !["domain", "compare", "scope", "demo"].includes(name) &&
          !(name === "platform" && appState.route.view === "designs") &&
          !(name === "category" && form.dataset.comparing === "true") &&
          v && v !== "all",
      );
    element("#active-filters").innerHTML =
      chips
        .map(([name, value]) => {
          const classificationLabel =
            (name === "category" || name === "visual") &&
            Object.hasOwn(classificationLabels[name], value)
              ? classificationLabels[name][value]
              : undefined;
          const label = name === "kind" && Object.hasOwn(componentKinds, value)
            ? t(...componentKinds[value])
            : name === "purpose" && Object.hasOwn(componentPurposes, value)
            ? t(...componentPurposes[value])
            : classificationLabel
            ? t(...classificationLabel)
            : name === "platform" && Object.hasOwn(platforms, value)
              ? t(...platforms[value])
              : name === "collection"
                ? l(discovery.collections.find((c) => c.id === value)?.name)
                : name === "q"
                  ? value
                  : form
                      .querySelector(
                        `input[name="${name}"][value="${CSS.escape(value)}"]`,
                      )
                      ?.closest("label")
                      ?.textContent?.replace(/\s*\d+\s*$/, "") || value;
          return `<button type="button" class="filter-chip" data-remove-filter="${name}" data-filter-value="${esc(value)}" aria-label="${t("清除", "Remove")} ${esc(labels[name])}: ${esc(label)}"><span>${esc(label)}</span>${icon("x")}</button>`;
        })
        .join("") +
      (chips.length
        ? `<button type="button" class="clear-filters" data-reset-filters>${t("清空条件", "Clear all")}</button>`
        : "");
  }

  /** @param {import("./types").Route} [route] */
  function filtered(route = appState.route) {
    return filterResources(
      resources,
      route,
      appState.favorites,
      route === appState.route
        ? currentValues()
        : Object.fromEntries(route.params),
    );
  }
  /** @param {import("./types").Resource[]} [results] */
  function updateFacetCounts(results) {
    const values = currentValues();
    // Omitting an inactive facet gives exactly the current results.
    /** @param {string} name */
    const countsForSelection = (name) => results && !selections(values[name]).length
      ? countFacet(results, name)
      : facetCounts(resources, appState.route, appState.favorites, values, name);
    const kinds = results ? countsForSelection("kind") : null;
    const picker = maybe(".kind-picker");
    if (picker) picker.hidden = !kinds;
    for (const button of all("[data-gallery-choice], [data-platform-choice], [data-kind]")) {
      const facet = button.dataset.galleryFacet || "platform";
      const choice = button.dataset.kind || button.dataset.galleryChoice || button.dataset.platformChoice;
      const active = (values[facet] || "all") === choice;
      button.setAttribute("aria-pressed", String(active));
      if (facet === "kind" && kinds && button instanceof HTMLButtonElement) {
        const count = kinds.get(choice || "all") || 0;
        button.disabled = !active && choice !== "all" && !count;
        element("span", button).textContent = String(count);
        if (active && picker && picker.dataset.active !== choice) {
          const initial = !picker.dataset.active;
          picker.dataset.active = choice;
          // "All" already starts at the left edge. Let the remaining counts
          // settle before measuring the strip for a selection or a deep link.
          if (!initial || choice !== "all") requestAnimationFrame(() => {
            if (!button.isConnected || picker.dataset.active !== choice) return;
            if (picker.scrollWidth > picker.clientWidth)
              picker.scrollLeft += button.getBoundingClientRect().left -
                picker.getBoundingClientRect().left - 12;
          });
        }
      }
    }
    if (isGallery(appState.route.view)) {
      const platform = values.platform || "";
      /** @type {Record<string, string>} */
      const params = Object.hasOwn(platforms, platform) ? { platform } : {};
      for (const link of all(".market-navigation [data-primary-view]"))
        if (isGallery(link.dataset.primaryView || ""))
          link.setAttribute("href", href(link.dataset.primaryView, "", params));
    }
    const modes = all("[data-market-mode]");
    const typeCounts = modes.length ? countsFor("type") : new Map();

    modes.forEach((el) => {
      const count = typeCount(typeCounts, el.dataset.marketMode || "explore");
      const unavailable = count === 0 && el.dataset.marketMode !== activeMode();
      el.setAttribute("aria-disabled", String(unavailable));
      el.tabIndex = unavailable ? -1 : 0;
      el.href = modeURL(el.dataset.marketMode || "explore");
      element("span", el).textContent = String(count);
    });
    for (const group of all("[data-facet]")) {
      const name = group.dataset.facet || "";
      const counts = countsForSelection(name);
      for (const field of group.querySelectorAll("input")) {
        const count = counts.get(field.value) || 0;
        field.disabled = !field.checked && !count;
        const label = field.closest("label");
        if (label)
          element("[data-facet-count]", label).textContent = String(count);
      }
    }
    for (const name of /** @type {const} */ (["category", "visual"])) {
      const counts = countsForSelection(name);
      const selected = selections(values[name]);
      const labels = classificationLabels[name];
      const label =
        selected.length === 1 && Object.hasOwn(labels, selected[0])
          ? labels[selected[0]]
          : null;
      element(`[data-classification="${name}"] span`).textContent = label
        ? t(...label)
        : selected.length
          ? String(selected.length)
          : t("全部", "All");
      for (const button of all(`[data-${name}]`)) {
        if (!(button instanceof HTMLButtonElement)) continue;
        const id = button.dataset[name] || "all";
        const count = counts.get(id) || 0;
        const pressed = id === "all" ? !selected.length : selected.includes(id);
        button.setAttribute("aria-pressed", String(pressed));
        button.disabled = id !== "all" && !pressed && !count;
        element("span", button).textContent = String(count);
      }
    }
  }

  /** @param {number} shown @param {number} total */
  function resultsSummary(shown, total) {
    return `<div class="market-results-line"><span>${t("已显示", "Showing")} <strong>${shown}</strong> / ${t("匹配", "matching")} <strong>${total}</strong></span></div>`;
  }

  function filterParameters() {
    const params = formValues();
    for (const k in params)
      if (!params[k] || params[k] === "all") delete params[k];
    if (appState.route.view === "favorites" && modeTypes[activeMode()])
      params.type = modeTypes[activeMode()];
    return params;
  }

  /** @param {HTMLElement} target @param {import("./types").Resource[]} items */
  function showExhibit(target, items) {
    const entries = items.map(key).join(" ");
    if (target.dataset.exhibit === entries) return;
    target.dataset.exhibit = entries;
    const render = () => {
      if (!target.isConnected || target.dataset.exhibit !== entries || !mountExhibit) return;
      disposeExhibit?.();
      disposeExhibit = mountExhibit(target, {
        t, l, href, items, params: appState.route.params,
        shellTheme: () => document.documentElement.dataset.theme === "dark" ? "dark" : "light",
        updateLocation(params) {
          history.replaceState(history.state, "", href("designs", "", Object.fromEntries(params)));
          appState.route = parse();
          appState.renderedNavigation = location.href + JSON.stringify(history.state);
        },
      });
      if (history.state?.browse?.workflowFocus === "design-exhibit" && history.state.browse.hash === location.hash)
        maybe("[data-exhibit-open]", target)?.focus({ preventScroll: true });
    };
    if (mountExhibit) render();
    else {
      target.innerHTML = `<p role="status">${t("正在加载界面…", "Loading interfaces…")}</p>`;
      void import("./home.js")
        .then((module) => {
          mountExhibit = module.mountHome;
          render();
        })
        .catch(() => {
          if (!target.isConnected || target.dataset.exhibit !== entries) return;
          delete target.dataset.exhibit;
          reconcileResults(target, resultGroup(items, "designs", t("界面设计", "Interface design")));
        });
    }
  }

  function emptyResults() {
    if (appState.route.view === "favorites" && !appState.favorites.size)
      return `<div class="market-empty saved-empty">
        ${icon("bookmark")}
        <h2 tabindex="-1">${t("还没有收藏", "No saved items yet")}</h2>
        <p>${t("在组件、界面或提示词中点收藏，随时回来继续查看。", "Bookmark a component, interface or prompt to return to it here.")}</p>
        <a class="button primary" href="${href("library")}">${t("浏览组件库", "Browse components")}${icon("arrow-right")}</a>
      </div>`;
    return `<div class="market-empty">${icon("search")}<h2 tabindex="-1">${t("调整搜索或筛选", "Adjust search or filters")}</h2><button class="button" data-reset-filters>${t("清空筛选", "Clear filters")}</button></div>`;
  }

  let resultRevision = 0;
  // History can return to a list before the descriptions arrive.
  // Restore its scroll and focus only after the corresponding cards mount.
  /** @param {boolean} [updateURL] @param {() => void} [afterRender] */
  function updateResults(updateURL = false, afterRender) {
    const revision = ++resultRevision;
    if (!maybe("#results")) return;
    const values = currentValues();
    const choice = comparisonFor(appState.route, values);
    const comparing = Boolean(choice && choice.id === values.compare);
    if (appState.route.view === "library") {
      const filters = element("#filters");
      if (filters.dataset.comparing !== String(comparing)) {
        filters.dataset.comparing = String(comparing);
        element(".library-title h1").textContent = comparing
          ? t("风格对照", "Compare styles") : t("组件库", "Components");
        element('#filters input[name="q"]').setAttribute("placeholder", comparing
          ? t("在对照中搜索", "Search these styles")
          : t("搜索组件", "Search UI"));
        const link = element(".library-title a");
        link.setAttribute("href", comparing ? href("library") :
          href("library", "", { category: "cards", compare: "cards" }));
        link.innerHTML = comparing
          ? `${icon("arrow-left")} ${t("返回组件库", "All components")}`
          : `${t("风格对照", "Compare styles")} ${icon("arrow-up-right")}`;
      }
    }
    const compareButton = element("button[data-compare-cards]");
    compareButton.hidden = !choice;
    if (choice) {
      compareButton.setAttribute("value", choice.id);
      compareButton.textContent = choice.id === "cards"
        ? t("对比卡片风格", "Compare card styles")
        : t("风格对照", "Compare styles");
    }
    compareButton.setAttribute("aria-pressed", String(comparing));
    if (!comparing) element("input[name=compare]").value = "";
    if (updateURL) {
      const parameters = filterParameters();
      const active = appState.route.params.get("system");
      if (appState.route.view === "designs" && active && filtered().some((item) => item.id === active)) {
        for (const field of ["system", "inspect", "screen"]) {
          const value = appState.route.params.get(field);
          if (value) parameters[field] = value;
        }
      }
      history.replaceState(
        { ...history.state, limit: appState.limit },
        "",
        href(appState.route.view, "", parameters),
      );
      appState.route = parse();
    }
    maybe("#filters")?.classList.toggle(
      "content-only-filters",
      savedContentOnly(),
    );
    const domain = appState.route.view === "favorites" ? savedDomain() : "ui";
    const platform = values.platform || "all";
    const layout = comparing
      ? "styles"
      : isGallery(appState.route.view)
        ? appState.route.view
        : values.q?.trim()
        ? "search"
        : appState.route.view === "explore" &&
            Object.keys(filterParameters()).every((name) => name === "q")
          ? "mixed"
          : "";
    // A full-text query needs the descriptions. Avoid building an incomplete
    // index just to discard it as soon as that request finishes.
    const searching = Boolean(values.q?.trim());
    const items = (searching && needsDescriptions()) || domain === "tool" || domain === "guidance"
      ? []
      : filtered();
    let ordered = items;
    if (layout === "mixed") {
      const groups = order.map((type) =>
        items.filter((item) => item.type === type),
      );
      ordered = Array.from(
        { length: Math.max(...groups.map((group) => group.length)) },
        (_, index) =>
          groups.flatMap((group) => (group[index] ? [group[index]] : [])),
      ).flat();
    } else if (layout === "designs" && !values.q?.trim()) {
      ordered = [
        ...items.filter((item) => designScope(item) === "case"),
        ...items.filter((item) => designScope(item) !== "case"),
      ];
    }
    if (layout === "library" && !searching)
      ordered = workbench.orderExamples(items, appState.favorites);
    const visible = ordered.slice(0, appState.limit);
    const needsCaptions =
      !isGallery(appState.route.view) && visible.some((item) => !item.description);
    if (needsDescriptions() && (searching || needsCaptions)) {
      const target = element("#results");
      if (!target.childElementCount)
        target.innerHTML = `<p role="status">${t("正在读取组件说明…", "Loading component descriptions…")}</p>`;
      void loadDescriptions().then(
        () => {
          if (target.isConnected && revision === resultRevision)
            updateResults(false, afterRender);
        },
        () => {
          if (target.isConnected && revision === resultRevision)
            target.innerHTML = `<p role="alert">${t("组件说明读取失败。", "Component descriptions could not be loaded.")}</p><button class="button" data-retry-descriptions>${t("重试", "Retry")}</button>`;
        },
      );
      return;
    }
    const extra =
      appState.route.view === "favorites"
        ? extraSaved(currentValues(), domain)
        : { count: 0, html: "", counts: {} };
    for (const link of all("[data-saved-domain]"))
      element("span", link).textContent = String(
        extra.counts[link.dataset.savedDomain || "all"] || 0,
      );
    const results = element("#results");
    if (appState.route.view === "library") workbench.mountSearchSuggestions(t);
    if (layout === "designs" && ordered.length) {
      showExhibit(results, ordered);
      updateFilterChips();
      updateFacetCounts();
      afterRender?.();
      return;
    }
    disposeExhibit?.();
    disposeExhibit = undefined;
    delete results.dataset.exhibit;
    const more = items.length > appState.limit
      ? `<button class="button load-more" data-more>${t("再看一些", "Explore more")} ${icon("arrow-down")}</button>` : "";
    const shared = layout === "library" ? sharedTrial(values) : undefined;
    if (layout === "library" && (items.length || shared)) {
      const batch = ordered.slice(0, appState.limit / 2);
      const linked = ordered.find((item) => item.id === values.demo);
      if (linked && !batch.includes(linked)) batch.push(linked);
      const remaining = items.length - batch.length;
      if (shared) batch.unshift(shared);
      workbench.renderGallery(results, { appState, saveButton, l, t, href }, batch, {
        purpose: values.purpose === "all" ? "" : values.purpose,
        searching, demo: values.demo, total: items.length, updateResults,
        platform: Object.hasOwn(platforms, platform) ? platform : "",
        more: remaining > 0 ? `<button type="button" class="button load-more" data-more>${t("显示更多", "Show more")} <span>(${remaining})</span>${icon("arrow-down")}</button>` : "",
      });
      updateFilterChips();
      updateFacetCounts(items);
      afterRender?.();
      return;
    }
    workbench.stopMotionPreviews();
    reconcileResults(
      results,
      `${resultsSummary(visible.length + extra.count, items.length + extra.count)}${comparing ? comparisonNav(values) : ""}${items.length + extra.count ? `${resultGroups(visible, layout)}${extra.html}${more}` : emptyResults()}`,
    );
    updateFilterChips();
    updateFacetCounts(layout === "library" ? items : undefined);
    observeCards();
    afterRender?.();
  }

  /** @param {() => void} afterRender */
  function restoreFilters(afterRender) {
    for (const el of all(
      "#filters select, #filters input:is([name=category], [name=visual])",
    ))
      if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement)
        el.value = appState.route.params.get(el.name) || "all";
    updateResults(false, afterRender);
  }
  return { listing, filtered, updateResults, restoreFilters,
    stopBrowsePreviews() {
      disposeExhibit?.();
      disposeExhibit = undefined;
      workbench.stopMotionPreviews();
    },
    /** @param {HTMLElement} button */
    pickExample: (button) => workbench.activate(button, updateResults),
  };
}
