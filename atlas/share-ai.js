// @ts-check
import "./styles/share.css";
import { showShellDialog } from "../shell/host.ts";
import { escapeHTML as esc } from "./html.js";
import { icon } from "../icons.js";
import { listedResources, isListed, resourceSource } from "../catalog.js";
import { designScope } from "./library-classification.js";
import { selectionLink } from "./ai-selection.js";
import { element } from "./dom.js";

/** @typedef {import("./types").Resource} Resource */
/** @typedef {import("./types").Locale} Locale */
/** @param {Resource} r */
const notesURL = (r) =>
  new URL("./ai/components/" + r.id + ".md", location.href).href;
/** @param {Resource} r */
const zip = (r) => "./downloads/resources/" + r.type + "-" + r.id + ".zip";
/** @param {string} path */
const absolute = (path) => new URL(path, location.href).href;

/** @param {Resource[]} items @param {Locale} locale @param {string} prompt */
async function markdown(items, locale, prompt) {
  const en = locale === "en";
  const header = [
    "# UI Design Atlas · " + items.length,
    prompt && (en ? "## Current task\n" : "## 当前任务\n") + prompt,
    en
      ? "Choose from the references below based on the existing project. Confirm the stack, dependencies and licence. Keep attribution and verify behavior."
      : "根据现有项目从以下参考中选择合适的实现，核对技术栈、依赖和许可。保留署名，验证实际行为。",
    "[Design](" +
      absolute("./ai/DESIGN.md") +
      ") · [Tokens](" +
      absolute("./ai/design-tokens.json") +
      ") · [Guide](" +
      absolute("./ai/selection.md") +
      ")",
  ].filter(Boolean);
  if (items.length === 1) {
    const url = notesURL(items[0]);
    const response = await fetch(url);
    if (!response.ok) throw Error("Unavailable guide");
    const notes = await response.text();
    if (!notes.startsWith("# ")) throw Error("Invalid guide");
    // An exported file has no site-relative base of its own.
    header.push(
      notes.replace(
        /\]\((\.\.\/[^)]+)\)/g,
        (_, path) => "](" + new URL(path, url).href + ")",
      ),
    );
  } else {
    // One request for the full selection, including items beyond the visible page.
    const response = await fetch("./ai/context-" + locale + ".json");
    if (!response.ok) throw Error("Unavailable collection");
    const contexts = await response.json();
    for (const r of items) {
      const entry = contexts[r.id];
      if (!entry) throw Error("Missing selection item");
      header.push(
        "## " + r.name[locale] + " · " + r.id,
        entry,
        "[AI](" +
          notesURL(r) +
          ") · [Source](" +
          absolute("./code/resources/" + r.type + "-" + r.id + ".json") +
          ") · [ZIP](" +
          absolute(zip(r)) +
          ")",
      );
    }
  }
  return header.join("\n\n") + "\n";
}

/** @param {Pick<import("./types").BaseDependencies,"appState"|"t"> & Pick<ReturnType<typeof import("./clipboard").createClipboard>,"copy"|"download"> & {
 * trigger: HTMLButtonElement; results: Resource[]; current?:Resource|null; prompt:string
 * }} args */
export function shareAI({
  appState,
  t,
  copy,
  download,
  trigger,
  current,
  results,
  prompt,
}) {
  if (!trigger.isConnected || document.querySelector("#share-ai")) return;
  const lang = appState.locale;
  const saved = listedResources.filter((r) =>
    appState.favorites.has(r.type + ":" + r.id),
  );
  const scopes = [
    {
      id: "current",
      title: t("当前资源", "Current"),
      items: current && isListed(current) ? [current] : [],
    },
    {
      id: "results",
      title: t("筛选结果", "Results"),
      items: results.filter(isListed),
    },
    { id: "saved", title: t("我的收藏", "Saved"), items: saved },
    { id: "all", title: t("整个图鉴", "All Atlas"), items: listedResources },
  ].filter((scope) => scope.items.length || scope.id === trigger.dataset.ai);
  const dialog = document.createElement("dialog");
  dialog.id = "share-ai";
  dialog.setAttribute("aria-labelledby", "share-heading");
  dialog.innerHTML = `<header><h2 id="share-heading">${t("分享给 AI", "Share with AI")}</h2>
    <button class="icon-button" aria-label="${t("关闭", "Close")}" autofocus>${icon("x")}</button></header>
    <div class="share-scopes" role="group" aria-label="${t("分享范围", "Scope")}">${scopes.map((s) => `<button data-scope="${s.id}">${s.title}</button>`).join("")}</div>
    <div class="share-content"></div>
    <footer><a href="./ai/DESIGN.md" download>${t("设计规范", "Design guide")} ↓</a>
    <a href="./ai/design-tokens.json" download>${t("设计变量", "Design tokens")} ↓</a>
    <a href="./ai/theme.css" download>CSS ↓</a></footer>`;
  const panel = element(".share-content", dialog);
  /** @param {typeof scopes[number]} scope */
  function select(scope) {
    const { items, id } = scope;
    for (const button of dialog.querySelectorAll("button[data-scope]"))
      button.setAttribute(
        "aria-pressed",
        String(button.getAttribute("data-scope") === id),
      );
    if (!items.length) {
      panel.innerHTML = `<p role="status">${t(
        "此范围内暂无可分享的公开界面资源。可以切换范围或先收藏组件。",
        "No public UI resources in this scope. Choose another scope or save a component first.",
      )}</p>`;
      return;
    }
    const url =
      id === "all"
        ? absolute("./llms.txt")
        : items.length === 1
          ? notesURL(items[0])
          : selectionLink(
              location.href,
              items.map((r) => r.id),
              lang,
            );
    const message =
      id === "current" && prompt
        ? t(
            "链接指向公开说明。复制内容和 Markdown 可带上当前任务。",
            "The link opens public notes. Copy or export to include the current task.",
          )
        : t(
            "仅分享公开界面资源。若助手无法读取链接或选集参数，请发送 Markdown。",
            "Only public UI items are shared. Send Markdown if your assistant cannot read the link or query.",
          );
    panel.innerHTML = `<h3>${items.length === 1 ? esc(items[0].name[lang]) : t(`${items.length} 项界面资源`, `${items.length} UI resources`)}</h3>
      <p>${message}</p>
      <div class="share-address"><input readonly aria-label="${t("AI 链接", "AI link")}" value="${esc(url)}"><button class="button primary" data-ai-copy>${icon("link")}${t("复制链接", "Copy link")}</button></div>
      <div class="share-buttons"><button class="button" data-context>${icon("copy")}${t("复制上下文", "Copy context")}</button>
        <button class="button" data-markdown>Markdown ↓</button>
        ${items.length === 1 ? `<a class="button" href="${zip(items[0])}" download>${t("源码", "Source")} ZIP ↓</a>` : ""}
      </div>
      <div class="share-status" role="status"></div>
      ${
        items.length > 1
          ? `<details><summary>${t("查看选集与源码包", "Review selection & source ZIPs")}</summary>
        <ul>${items
          .map(
            (
              r,
            ) => `<li><a href="${notesURL(r)}" target="_blank" rel="noopener noreferrer">${esc(r.name[lang])}</a>
          <small>${esc(resourceSource(r).license)}</small><a href="${zip(r)}" download>ZIP ↓</a></li>`,
          )
          .join("")}</ul></details>`
          : ""
      }`;
    const status = element(".share-status", panel);
    const address = panel.querySelector("input");
    if (address) address.onfocus = () => address.select();
    element("[data-ai-copy]", panel).onclick = async () => {
      await copy(url);
      if (!document.querySelector("#copy-fallback[open]"))
        status.textContent = t("已复制链接", "Link copied");
    };
    /** @type {Promise<string>|undefined} */
    let pending;
    for (const button of panel.querySelectorAll(
      "button[data-context], button[data-markdown]",
    )) {
      button.addEventListener("click", async () => {
        status.textContent = t("正在整理…", "Preparing…");
        try {
          pending ??= markdown(items, lang, id === "current" ? prompt : "");
          const text = await pending;
          if (!status.isConnected || !dialog.open) return;
          if (button.hasAttribute("data-markdown")) {
            download(
              text,
              "atlas-" + (items.length === 1 ? items[0].id : id) + ".md",
            );
            status.textContent = t("已生成 Markdown", "Markdown ready");
          } else {
            await copy(text);
            status.textContent = document.querySelector("#copy-fallback[open]")
              ? ""
              : t("已复制上下文", "Context copied");
          }
        } catch {
          pending = undefined;
          status.textContent = t(
            "读取失败，请重试。",
            "Could not load the notes. Try again.",
          );
        }
      });
    }
  }
  for (const scope of scopes)
    element('[data-scope="' + scope.id + '"]', dialog).onclick = () =>
      select(scope);
  // The default library visit should give a short, script-free link. The
  // complete subset of components is still available from Results.
  const wholeLibrary =
    trigger.dataset.ai === "results" &&
    appState.route.view === "library" &&
    results.length === listedResources.filter((r) => !designScope(r)).length;
  const initial =
    scopes.find((s) => s.id === (wholeLibrary ? "all" : trigger.dataset.ai)) ||
    scopes[scopes.length - 1];
  select(initial);
  element("header button", dialog).onclick = () => dialog.close();
  const close = () => dialog.close();
  window.addEventListener("hashchange", close);
  dialog.onclose = () => {
    window.removeEventListener("hashchange", close);
    dialog.remove();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
  };
  document.body.append(dialog);
  showShellDialog(dialog);
}
