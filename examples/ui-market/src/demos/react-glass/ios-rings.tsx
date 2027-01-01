import { useState } from "react";
import { ActivityRings } from "../../vendor/glasscn/activity-rings";
import { Scene, label } from "./ios";

export default function ActivityDays() {
  const [today, setToday] = useState(true);
  const totals = today ? [478, 37, 9] : [355, 23, 11];
  const goals = [600, 30, 12];
  const names = [
    label("活动", "Move"),
    label("锻炼", "Exercise"),
    label("站立", "Stand"),
  ];
  const colors = ["#ff2c66", "#9ce72b", "#33dcea"];
  const units = ["kcal", label("分钟", "min"), label("小时", "hr")];
  return (
    <Scene name="rings">
      <button type="button" className="ig-day" onClick={() => setToday(!today)}>
        <ActivityRings
          key={String(today)}
          size={144}
          stroke={15}
          gap={3}
          rings={totals.map((v, i) => ({
            value: v / goals[i],
            color: colors[i],
            label: names[i],
          }))}
        />
        <span className="ig-stats">
          <strong>
            {today ? label("今天", "Today") : label("昨天", "Yesterday")} ↔
          </strong>
          {names.map((name, i) => (
            <span key={name}>
              {name}
              <b style={{ color: colors[i] }}>
                {totals[i]}/{goals[i]} {units[i]}
              </b>
            </span>
          ))}
        </span>
      </button>
    </Scene>
  );
}
