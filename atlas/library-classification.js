// @ts-check

// Shared by the gallery and build-time image hints for a direct visit.
export const eagerCoverCount = 2;
export const featuredComponents = [
  "ui-moments-detent-dial",
  "ui-moments-bloom-toggle",
  "galaxy-synthwave",
  "bencho-context-meter",
  "ui-moments-scrub-wave",
  "galaxy-sky-switch",
  "bencho-slide-confirm",
  "cmdk-workspace-command",
  "tabler-icon-browser",
  "antd-form",
  "galaxy-typewriter",
  "beui-expandable-tabs",
  "ui-moments-flip-coin",
  "dawnui-tear-pass",
  "effect-atlas-pixel-wipe-button",
  "dawnui-liquid-glass",
  "ui-moments-ink-switch",
  "magicui-meteors",
  "magicui-marquee",
  "magicui-border-beam",
  "antd-table",
  "shadcn-admin-trend-chart",
  "libraries-thinking-orb",
  "magicui-word-rotate",
];

// These small native demos have no forms, navigation or external effects.
export const directExamples = new Set([
  "galaxy-sky-switch",
  "galaxy-synthwave",
  "ui-moments-bloom-toggle",
  "ui-moments-flip-coin",
  "ui-moments-scrub-wave",
]);

/** @type {Record<string, [string, string]>} */
export const componentPurposes = {
  input: ["输入操作", "Input"],
  navigation: ["导航布局", "Navigation"],
  content: ["内容展示", "Content"],
  feedback: ["状态反馈", "Feedback"],
  effects: ["视觉效果", "Effects"],
};

// Concrete controls are independent of the broad purpose and legacy category.
/** @type {Record<string, [string, string]>} */
export const componentKinds = {
  buttons: ["按钮", "Buttons"],
  switches: ["开关", "Switches"],
  forms: ["表单与输入", "Forms & inputs"],
  search: ["搜索", "Search"],
  navigation: ["导航与菜单", "Navigation"],
  cards: ["卡片与布局", "Cards & layouts"],
  icons: ["图标与头像", "Icons & avatars"],
  data: ["图表与表格", "Charts & tables"],
  feedback: ["通知与弹窗", "Alerts & dialogs"],
  loading: ["加载与进度", "Loading & progress"],
  backgrounds: ["背景", "Backgrounds"],
  text: ["文字", "Text"],
  effects: ["交互动效", "Interactions"],
};

/** @type {Record<string, string>} */
const kindOverrides = {
  "react-glass-switch": "switches",
  "react-glass-drag-switch": "switches",
  "react-glass-drag-lens": "effects",
  "react-glass-drag-merge": "effects",
  "ios27-switch": "switches",
  "dawnui-pull-cord": "switches",
  "galaxy-mode": "switches",
  "galaxy-lever": "switches",
  "galaxy-ivory": "switches",
  "galaxy-sky-switch": "switches",
  "ui-moments-bloom-toggle": "switches",
  "ui-moments-pull-cord": "switches",
  "ui-moments-breath-orb": "effects",
  "ui-moments-bell-toggle": "switches",
  "ui-moments-ink-switch": "switches",
  "ui-moments-rocker-switch": "switches",
  "ui-moments-fluent-switch": "switches",
  "ui-moments-astryx-switch": "switches",
  "antd-search": "search",
  "tabler-icon-browser": "search",
  "shadcn-admin-filter-toolbar": "search",
  "daisyui-theme-switcher": "cards",
  "mantine-list-density": "forms",
  "bencho-context-meter": "loading",
  "ui-moments-tide-progress": "loading",
  "ui-moments-download-ring": "loading",
  "ui-moments-elastic-string": "effects",
  "ui-moments-ripple-pad": "effects",
  "ui-moments-domino-row": "effects",
  "ui-moments-jelly-pad": "effects",
  "ui-moments-flip-coin": "effects",
  "effect-atlas-crosshair-image-reveal": "effects",
  "effect-atlas-shared-element-transition": "effects",
  "magicui-number-ticker": "text",
  "vaul-sort-sheet": "feedback",
};

/** @param {import("./types").Resource} resource */
export function componentKind(resource) {
  if (kindOverrides[resource.id]) return kindOverrides[resource.id];
  if (resource.category === "avatars") return "icons";
  return resource.category === "layout" ? "cards" : resource.category;
}

/** @type {Record<string, [string, string]>} */
export const designScopes = {
  page: ["页面", "Pages"],
  case: ["完整案例", "Systems"],
};

/** @type {Record<string, [string, string]>} */
export const platforms = {
  web: ["网页", "Web"],
  desktop: ["桌面端", "Desktop"],
  mobile: ["移动端 / iOS", "Mobile / iOS"],
};

/** @param {import("./types").Resource} resource */
export function resourcePlatforms(resource) {
  return resource.platformIds ||
    (resource.caseId === "shadcn-admin" || resource.id === "shadcn-admin"
      ? ["web", "desktop"]
      : ["web"]);
}

const fullPageBlocks = new Set([
  "shadcn-login-01",
  "shadcn-signup-01",
  "shadcn-dashboard-01",
]);

/** @param {import("./types").Resource} resource */
export function designScope(resource) {
  if (resource.type === "case") return "case";
  if (resource.type === "page" || fullPageBlocks.has(resource.id))
    return "page";
  return "";
}

/** @type {Record<string, string>} */
const purposesByCategory = {
  buttons: "input",
  forms: "input",
  search: "input",
  auth: "input",
  files: "input",
  settings: "input",
  navigation: "navigation",
  layout: "navigation",
  cards: "content",
  icons: "content",
  avatars: "content",
  data: "content",
  commerce: "content",
  portfolio: "content",
  feedback: "feedback",
  loading: "feedback",
  backgrounds: "effects",
  text: "effects",
};

/** Where a demo's original category describes its sample rather than its purpose. */
const purposeExceptions = {
  "dawnui-tracking-wheel": "input",
  "magicui-bento-grid": "content",
  "magicui-border-beam": "effects",
  "magicui-magic-card": "effects",
  "magicui-shine-border": "effects",
  "effect-atlas-crosshair-image-reveal": "effects",
  "effect-atlas-shared-element-transition": "effects",
  "fluent-dialog": "input",
  "shadcn-admin-task-drawer": "input",
  "shadcn-admin-user-dialog": "input",
  "bencho-context-meter": "feedback",
  "ui-moments-tide-progress": "feedback",
  "dnd-kit-agenda": "input",
  "number-flow-seat-total": "content",
  "react-markdown-preview": "content",
  "ui-moments-astryx-nav-icon": "navigation",
  "ui-moments-astryx-avatar-status-dot": "feedback",
  "ui-moments-astryx-timer": "feedback",
  "ui-moments-scrub-wave": "input",
  "ui-moments-domino-row": "effects",
  "ui-moments-jelly-pad": "effects",
  "ui-moments-flip-coin": "effects",
  "ui-moments-depth-stack": "effects",
  "ui-moments-card-fan": "effects",
  "ui-moments-elastic-string": "effects",
  "ui-moments-ripple-pad": "effects",
};

/** @param {import("./types").Resource} resource */
export function componentPurpose(resource) {
  if (designScope(resource)) return "";
  const exception = /** @type {Record<string, string>} */ (purposeExceptions)[resource.id];
  if (exception) return exception;
  if (resource.category === "text" && resource.libraryIds.includes("astryx"))
    return "content";
  return purposesByCategory[resource.category];
}

/** @type {Record<string, [string, string]>} */
export const promptTasks = {
  generate: ["生成界面", "Generate"],
  improve: ["优化界面", "Improve"],
  reuse: ["风格复用", "Reuse a style"],
};

/** @param {string} id */
export function promptTask(id) {
  if (id === "visual-quality") return "improve";
  if (id === "interface-reuse") return "reuse";
  return "generate";
}

/** @param {string} view */
export const isGallery = (view) => view === "library" || view === "designs";
