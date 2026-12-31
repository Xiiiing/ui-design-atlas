import { useState } from "react";
import { GlassTimerRing } from "@bitoflab/liquid-glass-react";
import { Scene, locale, label } from "./ios";

export default function Countdown() {
  const [finished, setFinished] = useState(false);
  return (
    <Scene name="countdown" bitoflab>
      {finished ? (
        <div className="ig-open">
          <h2 role="status">{label("计时结束", "Time’s up")}</h2>
          <button
            className="ig-action"
            type="button"
            onClick={() => setFinished(false)}
          >
            {label("重新计时", "Reset")}
          </button>
        </div>
      ) : (
        <GlassTimerRing
          duration={30}
          defaultPaused
          locale={locale}
          onEnd={() => setFinished(true)}
          labels={
            locale === "en"
              ? { resume: "Start" }
              : {
                  timer: "计时器",
                  cancel: "取消",
                  pause: "暂停",
                  resume: "开始",
                  ends: "结束于",
                }
          }
        />
      )}
    </Scene>
  );
}
