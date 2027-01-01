import { useState } from "react";
import { MapPin, MoonStar, MountainSnow, Trees, Waves } from "lucide-react";
import { LiquidGlassTabBar } from "../../vendor/whjbest/liquid-glass-tab-bar";
import "../../vendor/whjbest/styles.css";
import { Stage, label, useTone } from "./shared";
import { Landscape } from "./landscape";
import "./drag-tabbar.css";

const places = [
  {
    value: "coast",
    label: label("海岸", "Coast"),
    icon: <Waves />,
    title: label("大苏尔", "Big Sur"),
  },
  {
    value: "alpine",
    label: label("群山", "Peaks"),
    icon: <MountainSnow />,
    title: label("露易丝湖", "Lake Louise"),
  },
  {
    value: "forest",
    label: label("森林", "Woods"),
    icon: <Trees />,
    title: label("优胜美地", "Yosemite"),
  },
  {
    value: "night",
    label: label("夜空", "Stars"),
    icon: <MoonStar />,
    title: label("蒂卡波湖", "Lake Tekapo"),
  },
] as const;

export default function ScenicTabs() {
  const [value, setValue] = useState("alpine");
  const place = places.find((item) => item.value === value)!;
  const tone = useTone();

  return (
    <Stage scene={"scenic-tabs scenic-" + place.value}>
      <Landscape
        scene={place.value}
        night={tone === "dark" || value === "night"}
      />
      <output aria-live="polite">
        <MapPin size={16} aria-hidden />
        {place.title}
      </output>
      <LiquidGlassTabBar
        aria-label={label("风景导航", "Landscapes")}
        items={places}
        value={value}
        onValueChange={setValue}
        appearance={tone}
        glass={{
          blur: 7,
          // Keep real DOM icons on WebKit too. Without SVG backdrop filters
          // the component uses its CSS lens and magnifies the held item.
          refractionEngine: "svg",
          lensMagnification: 1.26,
          saturation: 1.5,
          chromaticAberration: 0.24,
          squishIntensity: 0.85,
          refraction: 0.82,
        }}
      />
    </Stage>
  );
}
