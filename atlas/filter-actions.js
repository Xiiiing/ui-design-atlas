// @ts-check
import { element, all, maybe } from "./dom.js";
import { selections } from "./filter-model.js";
import { setFieldValue } from "../shell/host.ts";
/** @param {{appState:import('./types').AppState;updateResults:(updateURL?:boolean)=>void;cancelInput:()=>void}} dependencies */
export function createFilterActions({ appState, updateResults, cancelInput }) {
  /** @param {HTMLButtonElement} b */
  return function handleFilterAction(b) {
    if (
      !b.matches(
        "[data-more],[data-kind],[data-gallery-choice],[data-platform-choice],[data-category],[data-visual],[data-remove-filter],[data-advanced-filters],[data-reset-filters],[data-classification],[data-compare-cards]",
      )
    )
      return false;
    if (b.hasAttribute("data-classification")) {
      const open = b.getAttribute("aria-expanded") === "false";
      for (const toggle of all("[data-classification]")) {
        const expanded = toggle === b && open;
        toggle.setAttribute("aria-expanded", String(expanded));
        element(`#facet-${toggle.dataset.classification}`).hidden = !expanded;
      }
      return true;
    }
    // Expanding a panel does not commit new filter values. Keep any pending
    // text input scheduled until a choice actually replaces that update.
    if (b.hasAttribute("data-advanced-filters")) {
      const expanded = b.getAttribute("aria-expanded") !== "true";
      appState.browseFiltersExpanded = expanded;
      b.setAttribute("aria-expanded", String(expanded));
      element("#filters").dataset.expanded = String(expanded);
      return true;
    }
    cancelInput();
    const choice = b.dataset.kind || b.dataset.galleryChoice || b.dataset.platformChoice;
    if (choice) {
      const field = element(`#filters input[name="${b.dataset.galleryFacet || "platform"}"]`);
      if (field instanceof HTMLInputElement) field.value = choice;
      appState.limit = 24;
      updateResults(true);
      if (b.dataset.kind) {
        const results = element("#results");
        if (results.getBoundingClientRect().top < 0)
          results.scrollIntoView({ block: "start", behavior: "instant" });
      }
      return true;
    }
    if (b.hasAttribute("data-compare-cards")) {
      const field = element("input[name=compare]");
      field.value = field.value ? "" : b.value;
      maybe('[data-classification][aria-expanded="true"]')?.click();
      appState.limit = 24;
      updateResults(true);
      return true;
    }
    if (b.hasAttribute("data-more")) {
      const existing = appState.route.view === "library"
        ? new Set(all("[data-component-pick]"))
        : null;
      appState.limit += 24;
      updateResults(true);
      if (existing)
        [...all("[data-component-pick]")].find((item) => !existing.has(item))?.focus();
      return true;
    }
    const facet = b.dataset.category ? "category" : "visual";
    const value = b.dataset[facet];
    if (value) {
      const field = element(
          facet === "category" ? "[name=category]" : "[name=visual]",
          element("#filters"),
        ),
        selected = selections(field.value);
      field.value =
        value === "all"
          ? "all"
          : (selected.includes(value)
              ? selected.filter((v) => v !== value)
              : [...selected, value]
            ).join(",");
      appState.limit = 24;
      updateResults(true);
      return true;
    }
    if (b.dataset.removeFilter) {
      const name = b.dataset.removeFilter;
      const field = element(`#filters [name="${name}"]`);
      if (name === "q") field.value = "";
      else if (name === "kind" || name === "purpose" || (name === "platform" && appState.route.view === "library"))
        field.value = "all";
      else if (name === "collection" || name === "style" || name === "audience" || name === "platform")
        field.remove();
      else if (name === "category" || name === "visual")
        field.value = selections(field.value)
          .filter((v) => v !== b.dataset.filterValue)
          .join(",");
      else {
        const input = element(
          `#filters input[name="${name}"][value="${CSS.escape(b.dataset.filterValue || "")}"]`,
        );
        if (input instanceof HTMLInputElement) input.checked = false;
      }
      appState.limit = 24;
      updateResults(true);
      return true;
    }
    if (b.hasAttribute("data-reset-filters")) {
      const form = element("#filters");
      form.reset();
      queueMicrotask(() => {
        for (const el of all("select.atlas-select-native", form))
          setFieldValue(el.dataset.shellField || "", "all");
        element("[name=q]", form).value = "";
        for (const field of all("input:is([name=kind], [name=purpose], [name=scope], [name=platform], [name=demo])", form))
          if (field instanceof HTMLInputElement) field.value = "all";
        element("[name=category]", form).value = "all";
        element("[name=visual]", form).value = "all";
        element("input[name=compare]", form).value = "";
        for (const el of form.querySelectorAll("input[type=checkbox]"))
          if (el instanceof HTMLInputElement) el.checked = false;
        for (const el of form.querySelectorAll(
          "[name=collection], [name=style], [name=audience]",
        ))
          el.remove();
        appState.limit = 24;
        updateResults(true);
      });
      return true;
    }
    return false;
  };
}
