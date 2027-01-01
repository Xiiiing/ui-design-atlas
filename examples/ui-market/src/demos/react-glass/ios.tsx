import type { ReactNode } from "react";
import { Stage } from "./shared";
import "./ios.css";

export { label, useTone } from "./shared";
export { locale } from "../../archive/i18n";

export function Scene({
  name,
  children,
  bitoflab,
}: {
  name: string;
  children: ReactNode;
  bitoflab?: boolean;
}) {
  return (
    <Stage scene={"ig ig-" + name} bitoflab={bitoflab}>
      {children}
    </Stage>
  );
}

// Chromium can swallow the next tap after a fast flick. Suppress default
// scrolling only once the upstream control owns the horizontal gesture.
export function keepNextTap(host: HTMLDivElement | null) {
  if (!host) return;
  const onMove = (event: TouchEvent) => {
    if (
      event.cancelable &&
      host.querySelector("[data-swipe-drag], .lg-slide.is-active")
    )
      event.preventDefault();
  };
  host.addEventListener("touchmove", onMove, { passive: false });
  return () => host.removeEventListener("touchmove", onMove);
}
