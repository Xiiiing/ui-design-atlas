import { useState } from "react";
import { GlassRangeSlider } from "@bitoflab/liquid-glass-react";
import { Stage, label } from "./shared";

const distribution = [
  12, 24, 31, 35, 46, 67, 56, 81, 93, 78, 73, 54, 61, 67, 78, 83, 90, 64, 53,
  48, 34, 24, 32, 16, 24, 12, 6,
];

export default function RoomBudget() {
  const [range, setRange] = useState<[number, number]>([200, 700]);
  const title = label("每晚房价", "Price per night");
  return (
    <Stage scene="rg-budget" bitoflab>
      <div className="rg-panel">
        <h3>{title}</h3>
        <output>
          ¥{range[0]} – ¥{range[1]}
        </output>
        <div className="rg-bars" aria-hidden="true">
          {distribution.map((height, i) => {
            const price = ((i + 0.5) * 1000) / distribution.length;
            return (
              <i
                key={i}
                style={{ height: height + "%" }}
                data-outside={price < range[0] || price > range[1]}
              />
            );
          })}
        </div>
        <GlassRangeSlider
          min={0}
          max={1000}
          step={10}
          gap={50}
          value={range}
          onChange={setRange}
          label={title}
          labels={{
            lower: label("最低价", "Minimum"),
            upper: label("最高价", "Maximum"),
          }}
          format={(v) => "¥" + v}
          tint="var(--rg-accent)"
        />
      </div>
    </Stage>
  );
}
