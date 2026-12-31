import { useState } from "react";
import { SunDim, Sun } from "lucide-react";
import { GlassSlider } from "../../vendor/freedesignmd/glass-slider";
import { Stage, label, useTone } from "./shared";

export default function Display() {
  const [level, setLevel] = useState(63);
  const title = label("屏幕亮度", "Brightness");
  return (
    <Stage scene="rg-display">
      <div className="rg-panel">
        <div className="rg-row">
          <strong>{title}</strong>
          <output>{level}%</output>
        </div>
        <div className="rg-row">
          <SunDim />
          <GlassSlider
            tone={useTone()}
            value={level}
            onChange={setLevel}
            min={0}
            max={100}
            step={1}
            label={title}
            valueText={(v) => v + "%"}
          />
          <Sun />
        </div>
      </div>
    </Stage>
  );
}
