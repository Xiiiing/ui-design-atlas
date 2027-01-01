import { useState } from "react";
import { GlassSwitch } from "@dazecoop/liquid-glass/react";
import "@dazecoop/liquid-glass/style.css";
import { Moon, BellRing } from "lucide-react";
import { Stage, label } from "./drag";

export default function Focus() {
  const [on, toggle] = useState(true);
  const name = label("勿扰模式", "Do Not Disturb");
  return (
    <Stage scene={"ld ld-focus " + (on ? "ld-silent" : "")}>
      {on ? <Moon fill="currentColor" aria-hidden /> : <BellRing aria-hidden />}
      <div>
        <b>{name}</b>
        <output>
          {on
            ? label("通知已静音", "Alerts silenced")
            : label("允许通知", "Alerts allowed")}
        </output>
      </div>
      <GlassSwitch
        aria-label={name}
        checked={on}
        onChange={toggle}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!event.repeat) toggle((value) => !value);
          }
        }}
      />
    </Stage>
  );
}
