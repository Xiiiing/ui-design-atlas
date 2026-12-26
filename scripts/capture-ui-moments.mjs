import { resourcePreview } from "../catalog.js";

const openFluent = {
  drawer: "button",
  accordion: "button",
  combobox: "[role=combobox]",
  dropdown: "[role=combobox]",
  menu: "button",
  tree: "[role=treeitem]",
  "tag-picker": "[role=combobox]",
  "avatar-group": "button",
  "split-button": 'button[aria-label="Export formats"]',
  overflow: 'button[aria-label="More actions"]',
  popover: "button",
  "inline-drawer": "button",
  "info-label": "button",
  "info-button": "button",
};
const openAstryx = {
  "date-range": "button",
  "date-input": "button",
  "bottom-sheet": "button",
  "bottom-sheet-switcher": "button",
  "command-palette": "button",
  drawer: "button",
  "dropdown-menu": "button",
  "dropdown-menu-group": "button",
  "dropdown-menu-item": "button",
  lightbox: "button",
  "drawer-header": "button",
  "mobile-nav": "button",
  "multi-selector": "[role=combobox]",
  "lab-comment-popover": "button",
  "lab-transfer-list-selector": "[role=combobox]",
  "lab-emoji-picker": "button",
  "lab-reasoning": "[role=button]",
  "lab-dialog-hero": "button",
  "info-tip": "button",
  "more-menu": "button",
  popover: "button",
  selector: "[role=combobox]",
  "selector-option": "[role=combobox]",
  "lab-tour": "button:has-text('Start tour')",
};
// Keep the label and the open menu readable when the poster is fitted into
// a library card. List popups need more space below the trigger than tips.
const closeUps = {
  fluent: {
    "accordion tree inline-drawer": [240, 180],
    "info-label info-button tooltip popover": [260, 192],
    "avatar-group menu split-button": [272, 244],
    "combobox dropdown tag-picker": [320, 312],
    overflow: [248, 262],
    spinner: [320, 240],
  },
  astryx: {
    "info-tip popover hover-card": [328, 244],
    "more-menu dropdown-menu": [280, 282],
    "lab-circle-check": [228, 228],
    "context-menu": [370, 330],
    "context-menu-item": [372, 504],
    "avatar-status-dot": [476, 222],
    "nav-icon": [232, 174],
    "bottom-sheet": [360, 316],
    "bottom-sheet-switcher": [420, 540],
    "selector-option": [352, 350],
    drawer: [480, 320],
    "command-palette": [448, 352],
    "status-dot lab-svg-icon lab-comment-pin icon icon-button badge spinner": [
      200, 150,
    ],
  },
};

// Open overlays through the real controls. Reserve upstream auto-fit for
// self-contained examples with no popover to position outside their bounds.
export async function captureMoment(page, resource, origin, theme) {
  const url = new URL(resourcePreview(resource, "zh-CN", theme), origin);
  const sample = url.searchParams.get("sample");
  const fluent = resource.id.startsWith("ui-moments-fluent-");
  const trigger = (fluent ? openFluent : openAstryx)[sample];
  const hover = [
    "tooltip",
    "hover-card",
    "nav-heading-menu",
    "top-nav-menu",
    "top-nav-mega-menu",
  ].includes(sample);
  const search = ["typeahead", "typeahead-item", "base-typeahead"].includes(
    sample,
  );
  const tall = sample.startsWith("lab-tab-bar");
  const large =
    sample.startsWith("lab-schedule-") ||
    ["lab-comments", "lab-list-input"].includes(sample);
  const closeUp = Object.entries(closeUps[fluent ? "fluent" : "astryx"]).find(
    ([names]) => names.split(" ").includes(sample),
  )?.[1];
  const compact =
    fluent &&
    !trigger &&
    !["dialog", "teaching-popover", "toast"].includes(sample);
  const [width, height] = closeUp || [
    tall ? 390 : large ? 840 : compact ? 320 : 480,
    tall || trigger || search || hover
      ? 480
      : large
        ? 630
        : compact
          ? 240
          : 360,
  ];
  if (!tall && !trigger && !hover && !search && !closeUp)
    url.searchParams.set("preview", "card");
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ colorScheme: theme });
  await page.mouse.move(0, 0);
  await page.goto(url.href);
  await page.waitForSelector('html[data-atlas-state="ready"]', {
    timeout: 15000,
  });
  await page.waitForFunction(
    () =>
      !document.documentElement.hasAttribute("data-fit-preview") ||
      !!document.querySelector('[data-preview-fit="ready"]'),
    undefined,
    { timeout: 10000 },
  );
  await page.evaluate(() => document.fonts.ready);
  if (fluent && sample === "overflow")
    await page.addStyleTag({
      content:
        "#demo .demo-stage { align-items: start; padding-top: 26px; box-sizing: border-box; }",
    });
  if (sample === "context-menu" || sample === "context-menu-item") {
    await page
      .getByText(/right-click/i)
      .first()
      .click({
        button: "right",
        position: { x: sample === "context-menu" ? 118 : 12, y: 86 },
      });
    await page.getByRole("menu").waitFor({ timeout: 3500 });
  } else if (trigger) {
    await page.locator(trigger).first().click({ timeout: 3500 });
    await page.mouse.move(0, 0);
  } else if (hover)
    await page
      .locator("button")
      .first()
      .hover({
        timeout: 3500,
        // This menu opens under the pointer and covers its own trigger.
        force: sample === "nav-heading-menu",
      });
  else if (search)
    await page.locator("input").first().fill("a", { timeout: 3500 });
  else if (fluent && sample === "progress")
    for (let step = 0; step < 3; step++)
      await page.locator("button").first().click();
  await page.waitForTimeout(sample.startsWith("chart-") || hover ? 880 : 440);
  await page.addStyleTag({
    content:
      "*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}",
  });
  const file = resource.cover.replace(
    /\.png$/,
    theme === "dark" ? "-dark.png" : ".png",
  );
  await page.screenshot({ path: file, animations: "allow" });
}
