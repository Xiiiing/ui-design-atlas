import { useState } from "react";
import { LiquentProvider, PageControl } from "liquent";
import { Stage, label } from "./shared";

export default function WeatherPages() {
  const [page, setPage] = useState(0);
  const cities = [
    [label("青岛", "Qingdao"), "23°", label("晴", "Sunny")],
    [label("苏州", "Suzhou"), "28°", label("晚霞", "Sunset")],
    [label("大理", "Dali"), "16°", label("晴夜", "Clear night")],
  ];
  const [city, temperature, forecast] = cities[page];
  return (
    <Stage scene={"rg-weather sky-" + page}>
      <div aria-live="polite">
        <strong>{city}</strong>
        <p>{temperature}</p>
        {forecast}
      </div>
      <LiquentProvider
        labels={{
          page: label("第 {page} 页，共 {count} 页", "Page {page} of {count}"),
        }}
      >
        <PageControl
          aria-label={label("城市", "Cities")}
          count={cities.length}
          value={page}
          onValueChange={setPage}
        />
      </LiquentProvider>
    </Stage>
  );
}
