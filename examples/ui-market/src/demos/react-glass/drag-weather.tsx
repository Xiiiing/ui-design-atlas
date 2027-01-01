import { useState } from "react";
import { LOOKS } from "@dazecoop/liquid-glass";
import { GlassTabBar } from "@dazecoop/liquid-glass/react";
import "@dazecoop/liquid-glass/style.css";
import { CloudSun, CloudRain, Sun } from "lucide-react";
import { Stage, label, chooseWithArrows, useTone } from "./drag";

const days = [
  { label: label("今天", "Today"), value: 0, icon: <CloudSun aria-hidden /> },
  {
    label: label("明天", "Tomorrow"),
    value: 1,
    icon: <CloudRain aria-hidden />,
  },
  { label: label("后天", "Day 3"), value: 2, icon: <Sun aria-hidden /> },
];
export default function Forecast() {
  const [day, setDay] = useState(0);
  const tone = useTone();
  return (
    <Stage scene={"ld ld-forecast ld-day" + day}>
      <output>{[22, 18, 26][day]}°</output>
      <GlassTabBar
        aria-label={label("天气预报", "Forecast")}
        items={days}
        look={{ ...LOOKS.tabs[tone], refraction: 10, zoom: 1.08, body: 0.07 }}
        value={day}
        onChange={setDay}
        onKeyDown={(event) => chooseWithArrows(event, setDay)}
      />
    </Stage>
  );
}
