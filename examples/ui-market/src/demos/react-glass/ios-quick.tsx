import { useState } from "react";
import { GlassControlButton } from "@bitoflab/liquid-glass-react";
import {
  Plane,
  Bluetooth,
  Moon,
  Wifi,
  RadioTower,
  Flashlight,
} from "lucide-react";
import { Scene, label } from "./ios";

export default function ControlTiles() {
  const tiles = [
    [label("飞行模式", "Airplane mode"), Plane, "#ff9500"],
    ["Wi-Fi", Wifi, "#047fff"],
    [label("蓝牙", "Bluetooth"), Bluetooth, "#047fff"],
    [label("蜂窝数据", "Cellular"), RadioTower, "#30bb58"],
    [label("勿扰模式", "Do Not Disturb"), Moon, "#7758e6"],
    [label("手电筒", "Flashlight"), Flashlight, "#d3831a"],
  ] as const;
  const [active, setActive] = useState([false, true, true, true, false, false]);
  function toggle(index: number, on: boolean) {
    const next = [...active];
    next[index] = on;
    // The airplane and cellular tiles are mutually exclusive in this demo.
    if (on && index === 0) next[3] = false;
    if (on && index === 3) next[0] = false;
    setActive(next);
  }
  return (
    <Scene name="quick" bitoflab>
      {tiles.map(([name, Icon, tint], i) => (
        <GlassControlButton
          key={name}
          label={name}
          value={active[i]}
          tint={tint}
          onChange={(on) => toggle(i, on)}
        >
          <Icon size={25} />
        </GlassControlButton>
      ))}
    </Scene>
  );
}
