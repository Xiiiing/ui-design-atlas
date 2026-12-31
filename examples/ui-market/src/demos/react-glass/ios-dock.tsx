import { useState } from "react";
import { TabBar } from "@onlymoein/liquidglass";
import { Earth, Images, Star } from "lucide-react";
import { Scene, label } from "./ios";

export default function AlbumDock() {
  const [value, setValue] = useState("all");
  const [mini, setMini] = useState(false);
  const sections = [
    {
      value: "all",
      icon: <Images />,
      label: label("图库", "Library"),
      count: 136,
    },
    {
      value: "places",
      icon: <Earth />,
      label: label("地点", "Places"),
      count: 28,
    },
    {
      value: "favorites",
      icon: <Star />,
      label: label("喜爱", "Favorites"),
      count: 17,
    },
  ];
  const selected = sections.find((s) => s.value === value)!;
  return (
    <Scene name={"dock ig-" + value}>
      <div className="rg-row">
        <h2>
          {selected.label} · {selected.count}
        </h2>
        <button
          type="button"
          className="ig-action"
          onClick={() => setMini(!mini)}
        >
          {mini ? label("展开", "Expand") : label("收起", "Collapse")}
        </button>
      </div>
      <TabBar
        items={sections}
        value={value}
        onValueChange={setValue}
        minimized={mini}
        aria-label={label("相册", "Album")}
        onExpand={() => setMini(false)}
      />
    </Scene>
  );
}
