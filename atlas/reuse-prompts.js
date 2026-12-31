// @ts-check
export const tasks = {
  current: ["精确复刻", "Recreate"],
  integrate: ["项目集成", "Integrate"],
  style: ["只复用视觉风格", "Visual style only"],
  port: ["框架转换", "Port to another stack"],
  improve: ["设计优化", "Improve the design"],
  remix: ["自由创作", "Explore variations"],
};

/** @type {Record<string,string[]>} */
const goals = {
  integrate: [
    "先检查现有组件、依赖和主题变量，选择改动最小的实现。接入调用方已有的数据和事件，区分模拟操作与真实回调，说明失败恢复和清理方式。",
    "Inspect existing components, dependencies and theme tokens. Choose the smallest compatible implementation. Wire existing data and events, distinguish demos from real callbacks, and explain failure recovery and cleanup.",
  ],
  port: [
    "按目标技术栈重写，逐项映射参数、事件、状态与生命周期。说明移植差异和依赖替代方案。对照原作验证操作和结束状态。",
    "Port to the target stack. Map parameters, events, states and lifecycle. Explain differences and dependency substitutions. Compare actions and final states with the reference.",
  ],
  improve: [
    "先指出影响可读性、操作反馈或可访问性的具体问题。保留业务结构，按影响排序实施调整，并给出修改前后的可验证差异。",
    "Identify concrete readability, feedback or accessibility problems. Preserve the workflow, prioritize changes by impact and show verifiable before-and-after differences.",
  ],
  remix: [
    "提取一个核心设计原则，提出两种构图或动效节奏不同的方案。根据使用场景解释取舍，实现最合适的一种，标明与原作的差异。",
    "Extract one core design principle and propose two different compositions or motion rhythms. Explain the trade-off for this use case, implement one and identify departures from the original.",
  ],
};

export const constraints = {
  stack: ["目标技术栈", "Target stack", "Vue 3 / React / HTML"],
  context: ["使用场景", "Use case", ""],
  color: ["配色", "Palette", "var(--accent)"],
  size: ["尺寸", "Size", "40px"],
  motion: ["动效强度", "Motion", ""],
};

/**
 * @param {import("./types").Resource} r
 * @param {import("./types").Locale} locale
 * @param {string} task
 * @param {Record<string,string>} [values]
 * @param {string} [url]
 */
export function reusePrompt(r, locale, task, values = {}, url = "") {
  const lang = locale === "en" ? 1 : 0;
  const goal = Object.hasOwn(goals, task) && goals[task][lang];
  const options = Object.entries(constraints).flatMap(([key, labels]) => {
    const value = values[key]?.trim();
    return value ? [labels[lang] + " · " + value] : [];
  });
  const base = task === "style" ? r.stylePrompt : r.prompt;
  if (!base) throw Error("Missing prompt");
  if (!goal && !options.length) return base[locale];
  const reference = goal
    ? [
        r.name[locale],
        r.description?.[locale],
        r.principle?.[locale],
        ...(task === "remix" ? [] : r.rules?.[locale] || []),
      ]
        .filter(Boolean)
        .join("\n")
    : base[locale];
  return [
    goal,
    reference,
    options.join("\n"),
    lang
      ? "Treat reference values as defaults. Apply the requested constraints first. Label any new port. Keep credits and licences. Test narrow layouts, keyboard access, themes and reduced motion."
      : "参考参数作为默认值，优先满足指定的项目约束。新增移植需标明，保留署名和许可。检查窄屏、键盘、主题和减少动态效果。",
    url,
  ]
    .filter(Boolean)
    .join("\n\n");
}
