import { useState } from "react";
import { Compass, Heart, Map } from "lucide-react";
import { GlassTabBar } from "../../vendor/freedesignmd/glass-tab-bar";
import { Stage, label, useTone } from "./shared";

export default function TravelBar() {
  const [tab, setTab] = useState("explore");
  const [query, setQuery] = useState<string | null>(null);
  const tabs = [
    { id: "explore", label: label("探索", "Explore"), icon: <Compass /> },
    { id: "map", label: label("地图", "Map"), icon: <Map /> },
    { id: "saved", label: label("收藏", "Saved"), icon: <Heart /> },
  ];
  const cities = [
    label("青岛", "Qingdao"),
    label("苏州", "Suzhou"),
    label("大理", "Dali"),
  ];
  const results = cities.filter((city) =>
    city.toLowerCase().includes(query?.trim().toLowerCase() || ""),
  );
  const search = label("搜索城市", "Search cities");
  return (
    <Stage scene={"rg-travel rg-" + tab}>
      {query === null ? (
        <h2 aria-live="polite">
          {tabs.find((item) => item.id === tab)?.label}
        </h2>
      ) : (
        <div className="rg-search">
          <input
            type="search"
            aria-label={search}
            autoFocus
            placeholder={search}
            value={query}
            onKeyDown={(event) => {
              if (event.key === "Escape") setQuery(null);
            }}
            onChange={(event) => setQuery(event.target.value)}
          />
          <p aria-live="polite">
            {results.join(" · ") || label("无匹配城市", "No matches")}
          </p>
        </div>
      )}
      <GlassTabBar
        tone={useTone()}
        tabs={tabs}
        value={tab}
        onChange={(next) => {
          setQuery(null);
          setTab(next);
        }}
        searchLabel={search}
        onSearch={() => setQuery(query === null ? "" : null)}
        style={{ width: "100%" }}
      />
    </Stage>
  );
}
