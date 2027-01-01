import { useState } from "react";
import { Bell, Vibrate } from "lucide-react";
import { GlassToggle } from "../../vendor/freedesignmd/glass-toggle";
import { Stage, label } from "./shared";

export default function AlertSettings() {
  const [sound, setSound] = useState(true);
  const [haptics, setHaptics] = useState(false);
  const tones = label("提示音", "Sounds");
  const vibration = label("触感反馈", "Haptics");
  return (
    <Stage scene="rg-settings">
      <div className="rg-panel">
        <div className="rg-row">
          <span>
            <Bell size={19} />
            {tones}
          </span>
          <GlassToggle
            size="l"
            checked={sound}
            onChange={setSound}
            label={tones}
          />
        </div>
        <div className="rg-row">
          <span>
            <Vibrate size={20} />
            {vibration}
          </span>
          <GlassToggle
            size="l"
            checked={haptics}
            onChange={setHaptics}
            label={vibration}
          />
        </div>
      </div>
    </Stage>
  );
}
