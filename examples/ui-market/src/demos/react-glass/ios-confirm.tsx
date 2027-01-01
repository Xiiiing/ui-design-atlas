import { useState } from "react";
import { GlassSlideToConfirm } from "@bitoflab/liquid-glass-react";
import { Bike, Check } from "lucide-react";
import { Scene, label, keepNextTap } from "./ios";

export default function ConfirmRide() {
  const [done, setDone] = useState(false);
  return (
    <Scene name="confirm" bitoflab>
      <Bike size={36} />
      <h2>{done ? label("骑行已结束", "Ride ended") : "12.8 km"}</h2>
      <div ref={keepNextTap} className="ig-confirm-action">
        {done ? (
          <button
            className="ig-action"
            type="button"
            onClick={() => setDone(false)}
          >
            {label("重新体验", "Try again")}
          </button>
        ) : (
          <GlassSlideToConfirm
            label={label("滑动结束骑行", "Slide to end ride")}
            icon={<Check />}
            tint="#29b972"
            onConfirm={() => setDone(true)}
          />
        )}
      </div>
    </Scene>
  );
}
