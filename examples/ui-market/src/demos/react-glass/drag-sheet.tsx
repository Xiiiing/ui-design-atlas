import { createElement, useRef, useState } from "react";
import "../../vendor/glassy-liquid/components/sheet";
import type { GlassSheetElement } from "../../vendor/glassy-liquid/components/sheet";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  TramFront,
  X,
} from "lucide-react";
import { Stage, label } from "./drag";

export default function Transit() {
  const sheet = useRef<GlassSheetElement>(null);
  const [large, setLarge] = useState(false);
  const name = label("列车时刻", "Departures");
  const stops = [
    label("北岸公园", "North Park"),
    label("中央车站", "Central"),
    label("海湾码头", "Bay Pier"),
  ];
  return (
    <Stage scene="ld ld-transit">
      <div>
        <TramFront aria-hidden />
        <span>{label("海岸线", "Coast Line")}</span>
      </div>
      <b>{stops[2]}</b>
      <button
        type="button"
        onClick={() => {
          setLarge(false);
          // The element exposes detents as a read-only property. React 19 needs the attribute.
          sheet.current?.setAttribute("detents", "106 large");
          sheet.current?.show();
        }}
      >
        {name}
        <ArrowUpRight size={16} />
      </button>
      {createElement(
        "glass-sheet",
        {
          ref: sheet,
          "aria-label": name,
          modal: "",
          ondetent: (event: CustomEvent<{ index: number }>) =>
            setLarge(event.detail.index === 1),
        },
        <div className="ld-stops">
          <div className="rg-row">
            <b>{name}</b>
            <button
              type="button"
              aria-expanded={large}
              aria-label={
                large ? label("收起", "Collapse") : label("展开", "Expand")
              }
              onClick={() => sheet.current?.snapTo(large ? 0 : 1)}
            >
              {large ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
            <button
              type="button"
              aria-label={label("关闭", "Close")}
              onClick={() => sheet.current?.hide()}
            >
              <X size={18} />
            </button>
          </div>
          {stops.map((stop, i) => (
            <div key={stop}>
              <span>{stop}</span>
              <time>{["09:41", "09:53", "10:05"][i]}</time>
            </div>
          ))}
        </div>,
      )}
    </Stage>
  );
}
