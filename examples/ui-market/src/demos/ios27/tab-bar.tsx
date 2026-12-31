import { useState, type CSSProperties } from "react";
import { Compass, Map, Heart, BriefcaseBusiness } from "lucide-react";
import { TabBar } from "../../vendor/ios27/components/TabBar/TabBar";
import { label } from "./shared";

export default function TravelTabs() {
  const [active, setActive] = useState("discover");
  const items = [
    { id: "discover", label: label("探索", "Explore"), icon: <Compass /> },
    { id: "map", label: label("地图", "Map"), icon: <Map /> },
    { id: "saved", label: label("收藏", "Saved"), icon: <Heart /> },
    { id: "trips", label: label("行程", "Trips"), icon: <BriefcaseBusiness /> },
  ];
  const places = [
    label("多洛米蒂", "Dolomites"),
    label("布莱埃斯湖", "Lake Braies"),
    label("富士山", "Mount Fuji"),
    label("冰岛南岸", "South Iceland"),
  ];
  const index = items.findIndex((item) => item.id === active);
  return (
    <section className="ios-study trip" data-localized data-place={active}>
      <div role="tabpanel" aria-live="polite" aria-label={items[index].label}>
        <span>{items[index].label}</span>
        <h1>{places[index]}</h1>
      </div>
      <TabBar
        aria-label={label("旅行", "Travel")}
        items={items}
        active={active}
        onChange={setActive}
        style={{ "--selection": index } as CSSProperties}
      />
    </section>
  );
}
