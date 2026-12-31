import { useState } from "react";
import { List, ListItem, Switch } from "liquent";
import { Bluetooth, Plane, Wifi } from "lucide-react";
import { Scene, label } from "./ios";

export default function Connections() {
  const [offline, setOffline] = useState(false);
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const airplane = label("飞行模式", "Airplane mode");
  const on = label("开启", "On");
  const off = label("关闭", "Off");
  return (
    <Scene name="settings">
      <List header={label("连接", "Connections")}>
        <ListItem
          icon={<Plane size={18} />}
          iconTint="#ff9500"
          label={airplane}
          accessory={
            <Switch
              aria-label={airplane}
              checked={offline}
              onCheckedChange={setOffline}
            />
          }
        />
        <ListItem
          icon={<Wifi size={18} />}
          iconTint="#007aff"
          label="Wi-Fi"
          accessory="none"
          detail={wifi && !offline ? "Studio" : off}
          disabled={offline}
          onClick={() => setWifi(!wifi)}
        />
        <ListItem
          icon={<Bluetooth size={18} />}
          iconTint="#007aff"
          label={label("蓝牙", "Bluetooth")}
          accessory="none"
          detail={bluetooth ? on : off}
          onClick={() => setBluetooth(!bluetooth)}
        />
      </List>
    </Scene>
  );
}
