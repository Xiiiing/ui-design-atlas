import { useState } from "react";
import { GlassDial } from "@bitoflab/liquid-glass-react";
import { Stage, label } from "./shared";

export default function Exposure() {
  const [ev, setEv] = useState(0.5);
  return (
    <Stage scene="rg-exposure" bitoflab>
      <div
        aria-hidden="true"
        className="rg-sky"
        style={{ filter: "brightness(" + (1 + ev * 0.25) + ")" }}
      />
      <GlassDial
        min={-2}
        max={2}
        step={0.1}
        major={5}
        value={ev}
        onChange={setEv}
        label={label("曝光", "Exposure")}
        format={(v) => (v > 0 ? "+" : "") + v.toFixed(1) + " EV"}
      />
    </Stage>
  );
}
