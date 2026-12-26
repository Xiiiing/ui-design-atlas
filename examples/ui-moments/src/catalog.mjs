import { fluentWorks } from "../gallery/fluent-ui/catalog.mjs";
import { astryxWorks } from "../gallery/astryx/catalog.mjs";
import { otherWorks } from "../assets/other-catalog.mjs";

// Both the primary gallery and the separate "Other" index contain live examples.
export const gallery = [...fluentWorks, ...astryxWorks, ...otherWorks].map(
  (work) => {
    const sample = work.id.slice(work.id.indexOf("-") + 1);
    const source = work.source;
    const fluent = source === "gallery/fluent-ui";
    const experimental = source === "gallery/astryx/experimental";
    const file = work.sourcePath
      .replace(
        "/node_modules/@astryxdesign/cli/assets/templates/blocks/components/",
        "/templates/",
      )
      .replace(
        "gallery/astryx/src/demo.jsx",
        "gallery/astryx/src/controls.jsx",
      );
    return {
      id: "ui-moments-" + work.id,
      library: fluent ? "fluent" : "astryx",
      source,
      sample,
      file,
      work,
      version: fluent
        ? "9.75.2"
        : experimental
          ? "0.7.17-canary.g72f2d7c"
          : "0.7.17",
      url: `${source}/dist/index.html?embed=ui&sample=${sample}`,
      licenses: fluent
        ? [
            "gallery/fluent-ui/vendor/LICENSE",
            "gallery/fluent-ui/vendor/UPSTREAM-LICENSE",
          ]
        : [work.credit.licensePath, "gallery/astryx/vendor/stylex/LICENSE"],
      style: fluent
        ? "gallery/fluent-ui/style.css"
        : "gallery/astryx/src/demo.css",
      notices: source + "/dist/THIRD_PARTY_LICENSES." + (fluent ? "md" : "txt"),
    };
  },
);
