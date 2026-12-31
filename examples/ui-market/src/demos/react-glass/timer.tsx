import { useState } from "react";
import { GlassTimerPicker } from "@bitoflab/liquid-glass-react";
import { locale } from "../../archive/i18n";
import { Stage, label } from "./shared";

export default function Duration() {
  const [seconds, setSeconds] = useState(3 * 3600 + 25 * 60);
  return (
    <Stage scene="rg-time" bitoflab>
      <GlassTimerPicker
        label={label("计时时长", "Duration")}
        locale={locale}
        value={seconds}
        onChange={setSeconds}
        maxHours={12}
        minuteStep={5}
      />
    </Stage>
  );
}
