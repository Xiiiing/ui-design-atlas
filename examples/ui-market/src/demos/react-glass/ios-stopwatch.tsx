import { GlassStopwatch } from "@bitoflab/liquid-glass-react";
import { Scene, locale } from "./ios";

export default function Stopwatch() {
  return (
    <Scene name="stopwatch" bitoflab>
      <GlassStopwatch
        labels={
          locale === "en"
            ? undefined
            : {
                stopwatch: "秒表",
                start: "开始",
                stop: "停止",
                lap: "计次",
                reset: "复位",
                laps: "分段用时",
                lapName: (n) => "第 " + n + " 圈",
                fastest: "最快",
                slowest: "最慢",
              }
        }
      />
    </Scene>
  );
}
