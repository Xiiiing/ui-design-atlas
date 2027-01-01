import { useState } from "react";
import { GlassColorPicker, GlassScene } from "@moerat/liquid-glass/react";
import { Stage, label, useTone } from "./drag";

export default function Wheel() {
  const [color, setColor] = useState("#ff622e");
  return (
    <Stage scene="ld ld-color rg-panel">
      <GlassScene appearance={useTone()}>
        <GlassColorPicker
          aria-label={label("色相和饱和度", "Hue and saturation")}
          size={148}
          value={color}
          onValueChange={setColor}
        />
        <div>
          <i style={{ backgroundColor: color }} />
          <span>{label("所选颜色", "Selected")}</span>
          <output>{color.toUpperCase()}</output>
        </div>
      </GlassScene>
    </Stage>
  );
}
