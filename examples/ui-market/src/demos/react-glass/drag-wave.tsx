import { createElement, useState } from "react";
import "../../vendor/glassy-liquid/components/slider";
import { Stage, label } from "./drag";

export default function Wave() {
  const [depth, setDepth] = useState(42);
  const name = label("波幅", "Amplitude");
  return (
    <Stage scene="ld ld-wave">
      <div className="rg-row">
        <b>{name}</b>
        <output>{depth}%</output>
      </div>
      <svg viewBox="0 0 284 66" aria-hidden>
        {Array.from({ length: 71 }, (_, i) => {
          const amp =
            (0.4 + 0.6 * Math.cos(i / 7) ** 2) *
            (0.55 + 0.45 * Math.cos(i * 0.9) ** 2) *
            depth *
            0.31;
          return (
            <path
              key={i}
              d={`M${2 + i * 4} ${32 - amp}v${amp * 2 + 2}`}
              stroke={i < 35 ? "#77ede5" : "#ab9bff"}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {createElement("glass-slider", {
        "aria-label": name,
        "aria-valuetext": depth + "%",
        step: 1,
        ref: (el: HTMLElement | null) => {
          if (el && !el.hasAttribute("value")) el.setAttribute("value", "42");
        },
        oninput: (event: Event) =>
          setDepth((event.target as HTMLElement & { value: number }).value),
      })}
    </Stage>
  );
}
