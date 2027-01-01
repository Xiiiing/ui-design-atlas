import type { KeyboardEvent } from "react";
import "./drag.css";
export { Stage, label, useTone } from "./shared";

// Daze ignores the click after dragging. Update controlled state directly for keys.
export function chooseWithArrows(
  event: KeyboardEvent<HTMLElement>,
  choose: (index: number) => void,
) {
  const buttons = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button"),
  );
  const index = buttons.indexOf(event.target as HTMLButtonElement);
  if (index === -1) return;
  let next;
  switch (event.key) {
    case "ArrowLeft":
      next = (index + buttons.length - 1) % buttons.length;
      break;
    case "ArrowRight":
      next = (index + 1) % buttons.length;
      break;
    case "Enter":
    case " ":
      next = index;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = buttons.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  buttons[next].focus();
  choose(next);
}
