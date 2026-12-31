import { slide } from "./slide-variants.mjs";
import {
  originalLoaders,
  originalMarkup,
} from "../examples/ui-market/public/ui-moments/upstream/gallery/loaders/originals.mjs";
import { resourceSource } from "../catalog.js";

const loaders = new Map(
  originalLoaders.map((item) => ["ui-moments-loader-" + item.key, item]),
);

// Embed only the component's own styles. The Atlas preview toolbar, fonts,
// providers and application CSS must not become dependencies of these files.
function loader(original) {
  // The hourglass animates its root too. The upstream snippet pauses only
  // descendants, and the preview shell normally supplies border-box sizing.
  const root = "." + original.className;
  const item = {
    ...original,
    css:
      original.css +
      `
${root}, ${root} * { box-sizing: border-box }
@media (prefers-reduced-motion: reduce) {
  ${root}, ${root}::before, ${root}::after { animation-play-state: paused !important }
}`,
  };
  if (original.key === "dot-field")
    item.css += "\n.um-dot-field { padding: calc(var(--size) * .20) }";
  if (original.key === "pixel-snake")
    item.css += "\n.um-pixel-snake { padding: calc(var(--size) * .18) }";
  const { size, color, speed } = item.defaults;
  const parts = item.parts
    .map((p) => `<span class="${p}"></span>`)
    .join("\n      ");
  return {
    name: "LoadingIndicator",
    help: {
      "zh-CN": `等待时挂载，结束时移除。size 以像素计，color 取主题色，speed 是每轮秒数，label 是可读名称。默认 ${size}px、${color}、${speed}s，深色建议 ${item.darkColor}。原生版通过 --size、--color、--period 和 aria-label 调整。`,
      en: `Mount during indeterminate waits and remove on completion. Set size in pixels, color, speed in seconds per cycle and an accessible label. Defaults: ${size}px, ${color}, ${speed}s. Suggested dark color: ${item.darkColor}. HTML uses --size, --color, --period and aria-label.`,
    },
    html: `<div role="status" aria-label="Loading">
  <div aria-hidden="true">${originalMarkup(item, item.defaults)}</div>
</div>`,
    react: `import type { CSSProperties } from "react";

type Props = { size?: number; color?: string; speed?: number; label?: string };

export default function LoadingIndicator({
  size = ${size}, color = "${color}", speed = ${speed}, label = "Loading"
}: Props) {
  return <div role="status" aria-label={label}>
    <style>{${JSON.stringify(item.css)}}</style>
    <span aria-hidden="true" className="${item.className}"
      style={{ "--size": size + "px", "--color": color, "--period": speed + "s" } as CSSProperties}>
      ${parts.replaceAll("class=", "className=")}
    </span>
  </div>;
}`,
    vue: `<script setup>
defineProps({
  size: { type: Number, default: ${size} },
  color: { type: String, default: "${color}" },
  speed: { type: Number, default: ${speed} },
  label: { type: String, default: "Loading" }
})
</script>
<template>
  <div role="status" :aria-label="label">
    <span aria-hidden="true" class="${item.className}"
      :style="{ '--size': size + 'px', '--color': color, '--period': speed + 's' }">
      ${parts}
    </span>
  </div>
</template>
<style>
${item.css}
</style>`,
  };
}

function beam() {
  const css = `.atlas-beam {
  pointer-events: none; position: absolute; inset: 0;
  border-radius: inherit; padding: 1px; overflow: hidden;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
}
.atlas-beam::before {
  content: ""; position: absolute; top: 0; left: 0;
  width: var(--beam-size, 100px); aspect-ratio: 1;
  offset-path: inset(0 round 12px);
  background: linear-gradient(to left, var(--beam-from, #ffaa40), var(--beam-to, #9c40ff), transparent);
  animation: atlas-beam-orbit var(--beam-period, 8s) linear infinite;
}
@keyframes atlas-beam-orbit { to { offset-distance: 100% } }
@media (prefers-reduced-motion: reduce) { .atlas-beam::before { animation: none } }`;
  return {
    name: "BorderBeam",
    help: {
      "zh-CN":
        "放在相对定位的容器内。CSS 精简版只包含边框，省略登录表单和 Motion 弹簧。size=100px，duration=8 秒，colorFrom / colorTo 控制渐变。原生版设置 --beam-size、--beam-period、--beam-from 和 --beam-to。",
      en: "Place inside a positioned parent. CSS border only, omitting the login demo and Motion transitions. Set size (100px), duration (8s), colorFrom and colorTo. HTML uses --beam-size, --beam-period, --beam-from and --beam-to.",
    },
    html: `<style>${css}</style>
<section style="position:relative;border-radius:12px;padding:24px">
  <span class="atlas-beam" aria-hidden="true"></span>
  <button type="button">Continue</button>
</section>`,
    react: `import type { CSSProperties } from "react";
type Props = {size?: number; duration?: number; colorFrom?: string; colorTo?: string};
export default function BorderBeam({size=100, duration=8, colorFrom="#ffaa40", colorTo="#9c40ff"}: Props) {
  return <span aria-hidden="true" className="atlas-beam" style={{
    "--beam-size": size+"px", "--beam-period": duration+"s",
    "--beam-from": colorFrom, "--beam-to": colorTo
  } as CSSProperties}><style>{${JSON.stringify(css)}}</style></span>;
}`,
    vue: `<script setup>
defineProps({
  size: {type:Number, default:100}, duration: {type:Number, default:8},
  colorFrom: {type:String, default:"#ffaa40"}, colorTo: {type:String, default:"#9c40ff"}
})
</script>
<template>
  <span aria-hidden="true" class="atlas-beam" :style="{
    '--beam-size': size+'px', '--beam-period': duration+'s',
    '--beam-from': colorFrom, '--beam-to': colorTo
  }"></span>
</template>
<style>
${css}
</style>`,
  };
}

function skySwitch(source) {
  // The archived SVG uses IDs only as CSS selectors. Use classes so that
  // multiple instances remain independent in the consuming application.
  const svg = source
    .match(/<svg [\s\S]+?<\/svg>/)[0]
    .replace(/ xmlns:xlink="[^"]*"/, "")
    .replaceAll(/ id="([^"]+)"/g, ' class="atlas-sky-$1"')
    .replace("<svg ", '<svg aria-hidden="true" ');
  const css =
    source
      .match(/<style>([\s\S]+?)<\/style>/)[1]
      .replaceAll(
        /#(theme-toggle-button|toggle|container|patches|stars|button|sun|moon|cloud)\b/g,
        ".atlas-sky-$1",
      ) +
    `
.atlas-sky-theme-toggle-button svg {display:block;width:100%}
.atlas-sky-toggle {position:absolute}
.atlas-sky-toggle:focus-visible + svg {outline:2px solid currentColor;outline-offset:2px}
@media (prefers-reduced-motion: reduce) {
  .atlas-sky-theme-toggle-button svg * {transition:none}
}`;
  return {
    name: "SkySwitch",
    help: {
      "zh-CN":
        "设置 label 描述开关。React 传入 checked 和 onChange(boolean)，Vue 使用 v-model，原生监听 change。调用方负责保存主题，可用空格键切换。",
      en: "Provide a label. Use checked and onChange(boolean) in React, v-model in Vue, or a change listener in HTML. The host owns theme persistence. Space toggles the switch.",
    },
    html: `<style>${css}</style>
<label class="atlas-sky-theme-toggle-button">
  <input class="atlas-sky-toggle" type="checkbox" role="switch" aria-label="Dark mode">
  ${svg}
</label>`,
    react: `"use client";
type Props = { checked: boolean; onChange: (value: boolean) => void; label?: string };
export default function SkySwitch({checked, onChange, label="Dark mode"}: Props) {
  return <label className="atlas-sky-theme-toggle-button">
    <style>{${JSON.stringify(css)}}</style>
    <input className="atlas-sky-toggle" type="checkbox" role="switch" aria-label={label}
      checked={checked} onChange={event => onChange(event.currentTarget.checked)} />
    ${svg.replaceAll("class=", "className=")}
  </label>;
}`,
    vue: `<script setup>
defineProps({modelValue: Boolean, label: {type:String, default:"Dark mode"}})
defineEmits(["update:modelValue"])
</script>
<template>
  <label class="atlas-sky-theme-toggle-button">
    <input class="atlas-sky-toggle" type="checkbox" role="switch" :aria-label="label"
      :checked="modelValue" @change="$emit('update:modelValue', $event.target.checked)">
    ${svg}
  </label>
</template>
<style>
${css}
</style>`,
  };
}

// Only these pinned, MIT-licensed examples have standalone implementations.
// Preserve the archived entry point, including the original JS/JSX, unchanged.
export function addVariants(resource, manifest) {
  const item = loaders.get(resource.id);
  const variant = item
    ? loader(item)
    : resource.id === "magicui-border-beam"
      ? beam()
      : resource.id === "galaxy-sky-switch"
        ? skySwitch(manifest.files[resource.files[0]])
        : resource.id === "bencho-slide-confirm"
          ? slide()
          : null;
  if (!variant) return;
  if (item) {
    // Identify both original files while retaining the HTML preview as default.
    const jsx = manifest.entryFiles[0].replace(
      /index\.html$/,
      "LoadingIndicator.jsx",
    );
    if (!manifest.files[jsx])
      throw Error("Missing original JSX for " + resource.id);
    manifest.entryFiles = [...new Set([...manifest.entryFiles, jsx])];
  }
  const source = resourceSource(resource);
  const license =
    manifest.files[source.licenseFile.replace("./examples/ui-market/", "")];
  if (
    source.license !== "MIT" ||
    !license?.includes("Permission is hereby granted")
  )
    throw Error("Missing MIT notice for " + resource.id);
  const note = [
    "UI Design Atlas adaptation · " + (resource.author || source.author),
    resource.sourceUrl,
    license.trim(),
  ].join("\n");
  const prefix = "standalone/" + variant.name;
  const entries = {
    react: prefix + ".tsx",
    vue: prefix + ".vue",
    native: prefix + ".html",
  };
  manifest.files[entries.react] =
    "/*\n" + note + "\n*/\n" + variant.react + "\n";
  manifest.files[entries.vue] =
    "<!--\n" + note + "\n-->\n" + variant.vue + "\n";
  manifest.files[entries.native] =
    '<!doctype html>\n<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    variant.name +
    "</title>\n<!--\n" +
    note +
    "\n-->\n<body>\n" +
    variant.html +
    "\n</body></html>\n";
  manifest.variants = { entries, help: variant.help };
  manifest.files["ATLAS-REUSE.md"] += [
    "",
    "## 精简实现 / Standalone implementations",
    ...Object.values(entries),
    ...Object.values(variant.help),
    "React + TSX (automatic JSX runtime) · Vue 3 SFC · HTML",
    "No additional runtime packages. Keep the MIT notices.",
    "",
  ].join("\n\n");
}
