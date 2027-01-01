import { useState } from "react";
import { GlassControlSlider } from "@bitoflab/liquid-glass-react";
import { Sun, Volume2, VolumeX } from "lucide-react";
import { Stage, label } from "./shared";

export default function QuickControls() {
  const [light, setLight] = useState(67);
  const [sound, setSound] = useState(38);
  return (
    <Stage scene="rg-controls" bitoflab>
      <GlassControlSlider
        label={label("亮度", "Brightness")}
        min={0}
        max={100}
        step={1}
        orientation="vertical"
        value={light}
        onChange={setLight}
      >
        <Sun />
      </GlassControlSlider>
      <GlassControlSlider
        label={label("音量", "Volume")}
        min={0}
        max={100}
        step={1}
        orientation="vertical"
        value={sound}
        onChange={setSound}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </GlassControlSlider>
    </Stage>
  );
}
