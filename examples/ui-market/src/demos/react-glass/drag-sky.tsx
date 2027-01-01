import { useState } from "react";
import { GlassSegment } from "@dazecoop/liquid-glass/react";
import "@dazecoop/liquid-glass/style.css";
import { Stage, label, chooseWithArrows } from "./drag";

export default function Sun() {
  const [period, setPeriod] = useState("dusk");
  return (
    <Stage scene={"ld ld-sky ld-" + period}>
      <output>{period === "dawn" ? "06:12" : "18:46"}</output>
      <div className="ld-horizon" aria-hidden>
        <i />
      </div>
      <GlassSegment
        options={[
          { value: "dawn", label: label("日出", "Sunrise") },
          { value: "dusk", label: label("日落", "Sunset") },
        ]}
        value={period}
        onChange={setPeriod}
        // The upstream two-way switch toggles for any click, including a re-selection.
        onClickCapture={(event) => {
          if ((event.target as Element).closest('[aria-checked="true"]')) {
            event.stopPropagation();
          }
        }}
        onKeyDown={(event) =>
          chooseWithArrows(event, (i) => setPeriod(i === 0 ? "dawn" : "dusk"))
        }
        aria-label={label("日照时刻", "Sun times")}
      />
    </Stage>
  );
}
