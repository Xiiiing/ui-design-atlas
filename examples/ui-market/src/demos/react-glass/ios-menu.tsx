import { useState } from "react";
import { Check, ArrowDownWideNarrow } from "lucide-react";
import { GlassMenu } from "../../vendor/freedesignmd/glass-menu";
import { Scene, label, useTone } from "./ios";

export default function SortMenu() {
  const [order, setOrder] = useState("date");
  const options = [
    { id: "date", label: label("按日期", "Date") },
    { id: "name", label: label("按名称", "Name") },
    { id: "size", label: label("按大小", "Size") },
  ];
  const files = [
    { title: "Lake", date: "04/15", size: 5 },
    { title: "Bay", date: "04/12", size: 2 },
    { title: "Pine", date: "03/22", size: 8 },
  ];
  if (order === "size") files.sort((a, b) => b.size - a.size);
  if (order === "name") files.sort((a, b) => a.title.localeCompare(b.title));
  return (
    <Scene name="menu">
      <div className="rg-panel">
        <GlassMenu
          label={label("排序", "Sort")}
          icon={<ArrowDownWideNarrow size={18} />}
          tone={useTone()}
          menuWidth={202}
          items={options.map((item) => ({
            ...item,
            icon: order === item.id ? <Check size={17} /> : undefined,
          }))}
          onSelect={setOrder}
        />
        <ol>
          {files.map((f) => (
            <li key={f.title}>
              <b>{f.title}</b>
              <small>{f.date}</small>
              <small>{f.size} MB</small>
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  );
}
