import { useState } from "react";
import { GlassRating } from "@bitoflab/liquid-glass-react";
import { Camera } from "lucide-react";
import { Scene, label } from "./ios";

export default function PhotoReview() {
  const [stars, setStars] = useState(3.5);
  return (
    <Scene name="rating" bitoflab>
      <div className="rg-panel">
        <h2>
          <Camera size={22} />
          {label("摄影体验", "Photo walk")}
        </h2>
        <GlassRating
          value={stars}
          allowHalf
          clearable
          onChange={setStars}
          size={34}
          gap={6}
          labels={{
            label: label("评分", "Rating"),
            star: (value) => label(value + " 星", value + " stars"),
          }}
        />
        <output>
          {stars > 0 ? stars + " / 5" : label("暂无评分", "No rating")}
        </output>
      </div>
    </Scene>
  );
}
