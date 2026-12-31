import { createElement, useState } from "react";
import "../../vendor/glassy-liquid/components/selector";
import { label } from "./shared";

const series = [
  [24, 43, 30, 62, 89, 25, 41, 54, 39, 78, 31, 18],
  [74, 52, 85, 65, 96, 52, 37],
  [56, 75, 44, 65, 77, 36, 65, 53, 82, 94, 59, 72],
];

export default function Activity() {
  const [period, setPeriod] = useState(1);
  const periods = [
    label("日", "Day"),
    label("周", "Week"),
    label("年", "Year"),
  ];
  const steps = [6280, 46100, 2309000];
  return (
    <section className="ios-study activity" data-localized>
      {/* React 19 forwards the custom element's native change event. */}
      {createElement(
        "glass-segmented",
        {
          "aria-label": label("时间范围", "Period"),
          value: String(period),
          onchange: (event: CustomEvent<{ index: number }>) =>
            setPeriod(event.detail.index),
        },
        periods.map((name) =>
          createElement("glass-segment", { key: name }, name),
        ),
      )}
      <div
        className="grouped"
        role="tabpanel"
        aria-live="polite"
        aria-label={periods[period]}
      >
        <h1>{label("步数", "Steps")}</h1>
        <strong>{steps[period].toLocaleString("en-US")}</strong>
        <div aria-hidden="true">
          {series[period].map((height, i) => (
            <i key={i} style={{ height: height + "%" }} />
          ))}
        </div>
      </div>
    </section>
  );
}
