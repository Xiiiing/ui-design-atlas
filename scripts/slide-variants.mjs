import ts from "typescript";

// One typed interaction implementation for all three bindings. Keep the
// gesture state local so a second instance or a remount cannot inherit it.
const mount = `function bindSlide(button: HTMLButtonElement, confirm: () => void) {
  const events = new AbortController();
  const options = {signal: events.signal};
  let grip: {id: number; start: number} | null = null;
  let timer: number | undefined;
  const reset = () => {
    grip = null;
    delete button.dataset.drag;
    delete button.dataset.done;
    button.style.removeProperty("--travel");
  };
  const finish = () => {
    if (button.dataset.done) return;
    reset();
    button.dataset.done = "true";
    timer = window.setTimeout(reset, 1500);
    confirm();
  };
  button.addEventListener("pointerdown", event => {
    if (grip || button.dataset.done || event.button !== 0 || !event.isPrimary) return;
    const x = event.clientX - button.getBoundingClientRect().left;
    if (x > 52) return;
    button.setPointerCapture(event.pointerId);
    grip = {id:event.pointerId, start:event.clientX};
    button.dataset.drag = "true";
  }, options);
  const distance = () => Math.max(1, button.getBoundingClientRect().width - 56);
  button.addEventListener("pointermove", event => {
    if (grip?.id !== event.pointerId) return;
    const x = Math.min(distance(), Math.max(0, event.clientX - grip.start));
    button.style.setProperty("--travel", x + "px");
  }, options);
  button.addEventListener("pointerup", event => {
    if (grip?.id !== event.pointerId) return;
    if (event.clientX - grip.start >= distance()) finish();
    else reset();
  }, options);
  for (const name of ["lostpointercapture", "pointercancel"] as const) {
    button.addEventListener(name, event => {
      if (grip?.id === event.pointerId) reset();
    }, options);
  }
  button.addEventListener("click", event => {
    if (event.detail === 0 && !grip) finish();
  }, options);
  return () => {
    events.abort();
    window.clearTimeout(timer);
    reset();
  };
}`;

const css = `.atlas-slide {
  position:relative; display:inline-flex; align-items:center; justify-content:center;
  width:240px; min-width:160px; height:56px; border:0; border-radius:28px;
  padding:4px 8px 4px 52px; color:inherit; font:inherit; cursor:grab;
  background:color-mix(in srgb,currentColor 10%,transparent);
  touch-action:pan-y; user-select:none;
}
.atlas-slide::before {
  content:"→"; display:grid; place-items:center; position:absolute; top:4px; left:4px;
  width:48px; height:48px; border-radius:24px; transform:translateX(var(--travel,0));
  background:var(--slide-color,#294ce3); color:white; font-size:22px;
  transition:transform .24s, width .24s;
}
.atlas-slide[data-drag]::before {transition:none}
.atlas-slide[data-drag] span, .atlas-slide[data-done] span {opacity:0}
.atlas-slide[data-done]::before {content:"✓"; width:calc(100% - 8px)}
@media (prefers-reduced-motion:reduce) { .atlas-slide::before { transition:none } }`;

export function slide() {
  const js = ts.transpile(mount, { target: ts.ScriptTarget.ES2022 });
  return {
    name: "SlideConfirm",
    help: {
      "zh-CN":
        "拖到尽头松手，或按 Enter / 空格确认。1.5 秒后复位。精简版用 CSS 替代弹簧，label 设置名称。React 传入 onConfirm，Vue 监听 @confirm，原生监听 atlas-confirm。调用方负责防重复提交与处理失败。",
      en: "Drag fully and release, or use Enter / Space. Resets after 1.5s. CSS replaces spring motion. Set label and use onConfirm in React, @confirm in Vue or atlas-confirm in HTML. The host must handle duplicate requests and failure.",
    },
    html: `<style>${css}</style>
<button class="atlas-slide" type="button"><span>Slide to confirm</span></button>
<script>
(() => {
  ${js}
  const button = document.currentScript.previousElementSibling;
  bindSlide(button, () => button.dispatchEvent(new CustomEvent("atlas-confirm", {bubbles:true})));
})();
</script>`,
    react: `"use client";
import { useEffect, useRef } from "react";

${mount}

type Props = { label?: string; onConfirm: () => void };
export default function SlideConfirm({label="Slide to confirm", onConfirm}: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const callback = useRef(onConfirm);
  useEffect(() => { callback.current = onConfirm }, [onConfirm]);
  useEffect(() => bindSlide(button.current!, () => callback.current()), []);
  return <button ref={button} type="button" className="atlas-slide">
    <style>{${JSON.stringify(css)}}</style>
    <span>{label}</span>
  </button>;
}`,
    vue: `<script setup>
import { onMounted, onBeforeUnmount, ref } from "vue"
defineProps({label:{type:String,default:"Slide to confirm"}})
const emit = defineEmits(["confirm"])
const button = ref(null)
${js}
let cleanup
onMounted(() => { cleanup = bindSlide(button.value, () => emit("confirm")) })
onBeforeUnmount(() => cleanup?.())
</script>
<template>
  <button ref="button" type="button" class="atlas-slide"><span>{{ label }}</span></button>
</template>
<style>
${css}
</style>`,
  };
}
