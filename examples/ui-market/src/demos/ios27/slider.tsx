import { useState, type CSSProperties } from "react";
import { Contrast } from "lucide-react";
import { Slider } from "../../vendor/ios27/components/Slider/Slider";
import { label } from "./shared";

export default function GlassTint() {
  const [tint, setTint] = useState(42);
  return (
    <section
      className="ios-study tint"
      data-localized
      style={{ "--tint": tint + "%" } as CSSProperties}
    >
      <output className="lens">
        <Contrast aria-hidden="true" />
        {label("着色", "Tint")} {tint}%
      </output>
      <div className="grouped">
        <Slider
          aria-label={label("玻璃着色", "Glass tint")}
          aria-valuetext={tint + "%"}
          value={tint}
          onChange={setTint}
          leading={label("通透", "Clear")}
          trailing={label("着色", "Tinted")}
        />
      </div>
    </section>
  );
}
