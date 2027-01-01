import { useState } from "react";
import { GlassScene, GlassSlider } from "@moerat/liquid-glass/react";
import { Stage, label, useTone } from "./drag";

export default function Size() {
  const [size, setSize] = useState(22);
  const name = label("文字大小", "Text size");
  return (
    <Stage scene="ld ld-size rg-panel">
      <GlassScene appearance={useTone()}>
        <div className="rg-row">
          <b>{name}</b>
          <output>{size} pt</output>
        </div>
        <p style={{ fontSize: size }}>{label("湖边漫步", "Lakeside walk")}</p>
        <div className="ld-scale">
          <span aria-hidden>A</span>
          <GlassSlider
            aria-label={name}
            value={size}
            min={14}
            max={30}
            step={2}
            ticks
            tint="#087df2"
            getValueText={(v) => v + " pt"}
            onValueChange={setSize}
          />
          <span aria-hidden>A</span>
        </div>
      </GlassScene>
    </Stage>
  );
}
