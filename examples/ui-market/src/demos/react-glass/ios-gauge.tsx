import { useState } from "react";
import { Watch, Smartphone, Headphones } from "lucide-react";
import { Gauge } from "../../vendor/glasscn/gauge";
import { Scene, label } from "./ios";

export default function Batteries() {
  const devices = [
    { name: label("手机", "Phone"), level: 84, Icon: Smartphone },
    { name: label("手表", "Watch"), level: 52, Icon: Watch },
    { name: label("耳机", "Headphones"), level: 18, Icon: Headphones },
  ];
  const [index, setIndex] = useState(0);
  const { name, level } = devices[index];
  return (
    <Scene name="gauge">
      <div className="rg-panel">
        <Gauge
          key={index}
          size={151}
          label={name}
          value={level}
          target={20}
          color={level < 20 ? "#fa453f" : "#30c76a"}
        >
          <strong>{level}%</strong>
          <small>{name}</small>
        </Gauge>
        <div className="ig-devices">
          {devices.map(({ name, Icon }, i) => (
            <button
              key={name}
              type="button"
              aria-label={name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              <Icon size={21} />
            </button>
          ))}
        </div>
      </div>
    </Scene>
  );
}
