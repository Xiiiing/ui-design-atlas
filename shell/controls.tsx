import {
  createElement,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Ellipsis } from "lucide-react";
import { MarketSelect, MarketMenu } from "./primitives";
import { fields, islands, type Island } from "./host";
import { SelectionGroup } from "./SelectionGroup";

function MoreNavigation({ links }: { links: HTMLAnchorElement[] }) {
  const english = document.documentElement.lang === "en";
  return (
    <MarketMenu
      ariaLabel={english ? "More resources" : "更多资料"}
      label={<Ellipsis size={18} aria-hidden="true" />}
      triggerClassName="more-nav-trigger"
      items={links.map((a) => ({
        key: a.href,
        label: a.getAttribute("aria-label") || a.textContent,
        selected: a.hasAttribute("aria-current"),
        onSelect: () => {
          if (a.target === "_blank")
            window.open(a.href, "_blank", "noopener,noreferrer");
          else location.hash = a.hash;
        },
      }))}
    />
  );
}
function CardMenu({ actions }: { actions: HTMLElement[] }) {
  return (
    <MarketMenu
      ariaLabel={
        document.documentElement.lang === "en" ? "More actions" : "更多操作"
      }
      label={<Ellipsis size={18} aria-hidden="true" />}
      triggerClassName="card-menu-trigger"
      items={actions.map((action) => ({
        label: action.getAttribute("aria-label"),
        onSelect: () => {
          action
            .closest(".asset-actions")
            ?.querySelector<HTMLElement>(".card-menu-trigger")
            ?.focus({ preventScroll: true });
          action.click();
        },
      }))}
    />
  );
}
function SelectAdapter({ source }: { source: HTMLSelectElement }) {
  const [value, setValue] = useState(source.value);
  const id = source.id || `filter-${source.name}`;
  useLayoutEffect(() => {
    fields.set(id, (next) => flushSync(() => setValue(next)));
    return () => {
      fields.delete(id);
    };
  }, [id]);
  const attributes = Object.fromEntries(
    Array.from(source.attributes)
      .filter((a) => a.name.startsWith("data-") || a.name.startsWith("aria-"))
      .map((a) => [a.name, a.value]),
  );
  return (
    <MarketSelect
      {...attributes}
      languagePicker={source.hasAttribute("data-locale")}
      id={id}
      name={source.name || undefined}
      data-shell-field={id}
      form={source.getAttribute("form") || undefined}
      value={value}
      required={source.required}
      disabled={source.disabled}
      onChange={(e) => setValue(e.target.value)}
    >
      {Array.from(source.options).map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.textContent}
        </option>
      ))}
    </MarketSelect>
  );
}
function selection(source: HTMLElement): ReactNode {
  const attributes = Object.fromEntries(
    Array.from(source.attributes)
      .filter(
        (a) =>
          ![
            "class",
            "data-shell-group",
            "data-shell-key",
            "data-shell-variant",
          ].includes(a.name),
      )
      .map((a) => [a.name, a.value]),
  );
  const children = Array.from(source.children).map((node, i) => {
    const attrs = Object.fromEntries(
      Array.from(node.attributes).map((a) => [
        a.name === "class"
          ? "className"
          : a.name === "tabindex"
            ? "tabIndex"
            : a.name,
        a.name === "disabled" ? true : a.value,
      ]),
    );
    return createElement(node.tagName.toLowerCase(), {
      ...attrs,
      key:
        node.getAttribute("data-tab") ||
        node.getAttribute("data-market-mode") ||
        node.getAttribute("data-category") ||
        i,
      dangerouslySetInnerHTML: { __html: node.innerHTML },
    });
  });
  return (
    <SelectionGroup
      {...attributes}
      as={source.tagName === "NAV" ? "nav" : "div"}
      className={source.className}
      variant={
        source.dataset.shellVariant === "underline" ? "underline" : "outline"
      }
      value={
        source.querySelector(
          '.active, [aria-pressed="true"], [aria-selected="true"]',
        )?.textContent
      }
    >
      {children}
    </SelectionGroup>
  );
}

function island(source: HTMLElement, kind: string) {
  const host = document.createElement("span");
  host.dataset.shellMounted = kind;
  if (source.dataset.shellKey) host.dataset.shellKey = source.dataset.shellKey;
  source.replaceWith(host);
  const root = createRoot(host);
  const record: Island = { root, kind };
  islands.set(host, record);
  return { host, root, record };
}

const controlSelector = [
  "select[data-shell-control]",
  "[data-shell-group]",
  "[data-shell-card-menu]",
  "[data-shell-navigation]",
].join(",");

function mountControl(el: HTMLElement) {
  if (!el.isConnected || el.closest("[data-shell-mounted]")) return;
  // A keyboard user may already be using a native control on a slow link.
  // Never replace a focused field or a group containing the active link.
  if (el instanceof HTMLDetailsElement && el.open) {
    el.addEventListener("toggle", () => mountControl(el), { once: true });
    return;
  }
  if (el.matches(":focus-within")) {
    el.addEventListener(
      "focusout",
      () => queueMicrotask(() => mountControl(el)),
      { once: true },
    );
    return;
  }
  if (el instanceof HTMLSelectElement) {
    const { root } = island(el, "select");
    flushSync(() => root.render(<SelectAdapter source={el} />));
  } else if (el.hasAttribute("data-shell-group")) {
    const { root, record } = island(el, "selection");
    record.update = (source) => flushSync(() => root.render(selection(source)));
    record.update(el);
  } else if (el.hasAttribute("data-shell-card-menu")) {
    // Keep native actions connected so delegated click handlers still run.
    const panel = el.querySelector<HTMLElement>("[data-card-actions]")!;
    panel.hidden = true;
    el.after(panel);
    const actions = Array.from(
      panel.querySelectorAll<HTMLElement>(":scope > *"),
    );
    const { root } = island(el, "card-menu");
    flushSync(() => root.render(<CardMenu actions={actions} />));
  } else if (el.hasAttribute("data-shell-navigation")) {
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>("a"));
    const { root } = island(el, "navigation");
    flushSync(() => root.render(<MoreNavigation links={links} />));
  }
}

// Mutation batches may move an existing island or add a whole subtree. Only
// mount new placeholders, and let retained controls keep their focus and state.
const observer = new MutationObserver((mutations) => {
  const pending = new Set<HTMLElement>();
  let removed = false;
  for (const change of mutations) {
    if (change.removedNodes.length) removed = true;
    for (const node of change.addedNodes) {
      if (
        !(node instanceof HTMLElement) ||
        !node.isConnected ||
        node.closest("[data-shell-mounted]")
      )
        continue;
      if (node.matches(controlSelector)) pending.add(node);
      for (const el of node.querySelectorAll<HTMLElement>(controlSelector))
        pending.add(el);
    }
  }
  if (removed) {
    for (const [host, record] of islands) {
      if (host.isConnected) continue;
      record.root.unmount();
      islands.delete(host);
    }
  }
  for (const el of pending) mountControl(el);
});
observer.observe(document.body, { childList: true, subtree: true });
// The first view can render while this lower priority module is in flight.
for (const el of document.querySelectorAll<HTMLElement>(controlSelector))
  mountControl(el);
