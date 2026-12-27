import type { Root } from "react-dom/client";
import { lockPageScroll } from "./scroll-lock";
import "../vendor/yingxu-ui/reference/css/selection.css";
import "./theme.css";

// React islands reuse the production controls without replacing the catalog,
// native form values, hash routing or the separately built archived interfaces.
export type Island = {
  root: Root;
  kind: string;
  update?: (source: HTMLElement) => void;
};
export const islands = new Map<HTMLElement, Island>();
export const fields = new Map<string, (value: string) => void>();
export function fieldValue(id: string) {
  return document.querySelector<HTMLSelectElement>(
    `select[data-shell-field="${id}"], select#${id}`,
  )?.value;
}
export function setFieldValue(id: string, value: string) {
  const update = fields.get(id);
  if (update) update(value);
  else {
    const el = document.getElementById(id) as HTMLSelectElement | null;
    if (el) el.value = value;
  }
}

// Retain navigation roots across catalog updates so keyboard focus stays stable.
export function replaceShellHTML(target: Element, html: string) {
  const focused = target.contains(document.activeElement)
    ? (document.activeElement as HTMLElement)
    : null;
  // A select can portal into a dialog or body, outside its own mount. Unmount
  // those controls while their portal parent still exists. Clearing the dialog
  // first would make React remove an already removed portal node.
  for (const [host, record] of islands) {
    if (record.kind !== "selection" && target.contains(host)) {
      record.root.unmount();
      islands.delete(host);
    }
  }

  const retained = new Map(
    Array.from(
      target.querySelectorAll<HTMLElement>(
        "[data-shell-key][data-shell-mounted=selection]",
      ),
    ).map((host) => [host.dataset.shellKey, host]),
  );
  const template = document.createElement("template");
  template.innerHTML = html;
  const updates: (() => void)[] = [];
  for (const source of template.content.querySelectorAll<HTMLElement>(
    "[data-shell-group]",
  )) {
    const host = retained.get(source.dataset.shellKey);
    const record = host && islands.get(host);
    if (host && record?.update) {
      const copy = source.cloneNode(true) as HTMLElement;
      source.replaceWith(host);
      updates.push(() => record.update!(copy));
    }
  }
  target.replaceChildren(template.content);
  updates.forEach((update) => update());
  // Moving a retained root through the template temporarily detaches it. Keep
  // native link focus without moving the document or the horizontal scroller.
  if (focused?.isConnected) focused.focus({ preventScroll: true });
}

const dialogLocks = new Map<HTMLDialogElement, () => void>();
export function showShellDialog(dialog: HTMLDialogElement) {
  if (dialog.open) return;
  // A locale/route update can close and reopen the same dialog before its old
  // close event runs. Release the old owner now; ignore that stale event while
  // the new dialog is open, rather than releasing the new owner's lock.
  dialogLocks.get(dialog)?.();
  const release = lockPageScroll();
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    release();
    dialog.removeEventListener("close", onClose);
    if (dialogLocks.get(dialog) === dispose) dialogLocks.delete(dialog);
  };
  const onClose = () => {
    if (!dialog.open) dispose();
  };
  dialogLocks.set(dialog, dispose);
  dialog.addEventListener("close", onClose);
  dialog.showModal();
}
export function browseScroll() {
  return scrollY;
}
export function scrollBrowseTo(top: number) {
  scrollTo({ top, behavior: "instant" });
}
