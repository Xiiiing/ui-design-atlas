import { useState } from "react";
import { Bell, Vibrate } from "lucide-react";
import { Toggle } from "../../vendor/ios27/components/Toggle/Toggle";
import { label } from "./shared";

export default function Notifications() {
  const [enabled, setEnabled] = useState(true);
  const [haptics, setHaptics] = useState(false);
  return (
    <section className="ios-study settings" data-localized>
      <h1>{label("通知", "Notifications")}</h1>
      <div className="grouped">
        <Toggle
          label={
            <>
              <Bell size={28} />
              {label("允许通知", "Allow Notifications")}
            </>
          }
          checked={enabled}
          onChange={setEnabled}
        />
        <Toggle
          label={
            <>
              <Vibrate size={28} />
              {label("触感反馈", "Haptics")}
            </>
          }
          checked={haptics}
          disabled={!enabled}
          onChange={setHaptics}
        />
      </div>
    </section>
  );
}
