import { useState, type PointerEvent } from "react";
import {
  GlassScene,
  GlassSegmented,
  GlassSegmentedItem,
} from "@moerat/liquid-glass/react";
import { Bike, Footprints, Timer } from "lucide-react";
import { Stage, label, useTone } from "./drag";

const workouts = [
  {
    id: "walk",
    name: label("步行", "Walk"),
    km: "3.12",
    icon: Footprints,
    color: "#9af939",
    minutes: 38,
  },
  {
    id: "run",
    name: label("跑步", "Run"),
    km: "6.48",
    icon: Timer,
    color: "#ff697e",
    minutes: 32,
  },
  {
    id: "ride",
    name: label("骑行", "Cycle"),
    km: "18.5",
    icon: Bike,
    color: "#63e4ff",
    minutes: 54,
  },
];
// In Moerat's CSS fallback only the selected label is painted. Follow the
// pointer visually while leaving capture, cancellation and selection to Moerat.
function follow(event: PointerEvent<HTMLDivElement>) {
  const track = event.currentTarget;
  if (
    !event.isPrimary ||
    !(event.buttons & 1) ||
    !track.hasAttribute("data-lg-fallback")
  )
    return;
  const box = track.getBoundingClientRect();
  track.style.setProperty(
    "--finger",
    (100 * (event.clientX - box.left)) / box.width + "%",
  );
}
function release(event: PointerEvent<HTMLDivElement>) {
  if (event.isPrimary) event.currentTarget.style.removeProperty("--finger");
}

export default function Workout() {
  const [selected, select] = useState("run");
  const {
    km,
    minutes,
    icon: Icon,
    color,
  } = workouts.find((w) => w.id === selected)!;
  return (
    <Stage scene="ld ld-fitness">
      <GlassScene appearance={useTone()}>
        <div className="ld-stats" style={{ color }}>
          <Icon size={33} aria-hidden />
          <output>
            {km} <span>km</span>
          </output>
          <span>
            {minutes} {label("分钟", "min")}
          </span>
        </div>
        <GlassSegmented
          aria-label={label("锻炼项目", "Workout")}
          kind="radio"
          onPointerDownCapture={follow}
          onPointerMoveCapture={follow}
          onPointerUpCapture={release}
          onLostPointerCapture={release}
          onPointerCancelCapture={release}
          floating
          value={selected}
          onValueChange={select}
        >
          {workouts.map((w) => (
            <GlassSegmentedItem key={w.id} value={w.id}>
              {w.name}
            </GlassSegmentedItem>
          ))}
        </GlassSegmented>
      </GlassScene>
    </Stage>
  );
}
