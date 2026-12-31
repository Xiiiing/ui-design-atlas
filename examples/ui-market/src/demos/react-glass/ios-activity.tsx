import { useState } from "react";
import { GlassLiveActivity } from "@bitoflab/liquid-glass-react";
import { Coffee } from "lucide-react";
import { Scene, label, useTone } from "./ios";

export default function Pickup() {
  const tone = useTone();
  const [step, setStep] = useState(1);
  const stages = [
    label("已接单", "Order received"),
    label("咖啡制作中", "Brewing"),
    label("请到店取餐", "Ready for pickup"),
  ];
  return (
    <Scene name="activity" bitoflab>
      <div className="ig-clock" aria-hidden="true">
        09:41
      </div>
      <GlassLiveActivity
        icon={<Coffee />}
        title={stages[step]}
        subtitle={label("燕麦拿铁 · 1 杯", "Oat latte · 1 cup")}
        value="#042"
        progress={(step + 1) / 3}
        tint={tone === "dark" ? "#ffd09b" : "#8e4209"}
        onClick={() => setStep((step + 1) % stages.length)}
      />
    </Scene>
  );
}
