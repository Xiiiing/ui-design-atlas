import { useState, type ReactNode } from "react";
import { Footprints } from "lucide-react";
import { Stage, label } from "./shared";

const periodOptions = () => [
  {
    value: "day",
    label: label("日", "Day"),
    count: "6,807",
    trend: [18, 24, 73, 48, 34, 28, 56, 62, 96, 52, 43, 28],
  },
  {
    value: "week",
    label: label("周", "Week"),
    count: "8,426",
    trend: [28, 60, 41, 75, 56, 100, 82],
  },
  {
    value: "year",
    label: label("年", "Year"),
    count: "7,214",
    trend: [36, 46, 35, 32, 52, 74, 86, 72, 63, 54, 38, 62],
  },
];

type PeriodProps = {
  items: { label: string; value: string }[];
  value: string;
  onValueChange: (value: string) => void;
  "aria-label": string;
};

export function Periods({
  children,
  source,
}: {
  children: (props: PeriodProps) => ReactNode;
  source: "onlymoein" | "liquent" | "bitoflab";
}) {
  const [periods] = useState(periodOptions);
  const [value, onValueChange] = useState("week");
  const current = periods.find((period) => period.value === value)!;
  return (
    <Stage scene={source} bitoflab={source === "bitoflab"}>
      <div className="rg-period">
        {children({
          items: periods,
          value,
          onValueChange,
          "aria-label": label("统计周期", "Period"),
        })}
      </div>
      <div className="rg-panel">
        <h3>
          <Footprints size={17} strokeWidth={2.6} />
          {value === "day"
            ? label("步数", "Steps")
            : label("日均步数", "Daily average")}
        </h3>
        <output>
          {current.count} <small>{label("步", "steps")}</small>
        </output>
        <div className="rg-bars" aria-hidden="true">
          {current.trend.map((height, i) => (
            <i key={i} style={{ height: height + "%" }} />
          ))}
        </div>
      </div>
    </Stage>
  );
}
