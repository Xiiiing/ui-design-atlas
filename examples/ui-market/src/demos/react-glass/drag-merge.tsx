import { useId, useState } from "react";
import {
  GlassGroup,
  GlassScene,
  GlassSlider,
  GlassSurface,
} from "@moerat/liquid-glass/react";
import { Camera, Flashlight } from "lucide-react";
import { Stage, label, useTone } from "./drag";

export default function Merge() {
  const [gap, setGap] = useState(6);
  const bridge = useId();
  const name = label("间距", "Spacing");
  return (
    <Stage scene="ld ld-merge">
      <GlassScene appearance={useTone()}>
        {/* A soft SVG union keeps the two shapes visible without the WebGL worker. */}
        <svg
          aria-hidden
          className="ld-bridge"
          width="216"
          height="94"
          viewBox="0 0 216 94"
        >
          <defs>
            <filter id={bridge} x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="7" />
              <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -8" />
            </filter>
          </defs>
          <g fill="currentColor" filter={"url(#" + bridge + ")"}>
            <circle r="30" cx={78 - gap / 2} cy="47" />
            <circle r="30" cx={138 + gap / 2} cy="47" />
          </g>
        </svg>
        <GlassGroup
          spacing={19}
          className="ld-drops"
          style={{ gap }}
          aria-hidden
        >
          <GlassSurface radius={30}>
            <Flashlight />
          </GlassSurface>
          <GlassSurface radius={30}>
            <Camera />
          </GlassSurface>
        </GlassGroup>
        <div className="ld-gap">
          <span>{name}</span>
          <GlassSlider
            aria-label={name}
            value={gap}
            min={0}
            max={86}
            step={1}
            tint="#fff"
            getValueText={(v) => v + " px"}
            onValueChange={setGap}
          />
          <output>{gap} px</output>
        </div>
      </GlassScene>
    </Stage>
  );
}
