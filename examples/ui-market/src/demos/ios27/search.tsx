import { useState } from "react";
import { MapPin } from "lucide-react";
import { SearchBar } from "../../vendor/ios27/components/SearchBar/SearchBar";
import { label } from "./shared";

export default function PlaceSearch() {
  const [query, setQuery] = useState("");
  const places = [
    ["东京", "Tokyo"],
    ["京都", "Kyoto"],
    ["大阪", "Osaka"],
  ];
  const matches = places.filter((place) =>
    place.some((name) =>
      name.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  return (
    <section className="ios-study places">
      <h1>{label("目的地", "Destinations")}</h1>
      <SearchBar
        aria-label={label("搜索城市", "Search cities")}
        placeholder={label("搜索城市", "Search cities")}
        value={query}
        onChange={setQuery}
      />
      <ul className="grouped" aria-live="polite" data-localized>
        {matches.map(([zh, en]) => (
          <li key={en}>
            <MapPin size={18} aria-hidden="true" />
            {label(zh, en)}
          </li>
        ))}
        {!matches.length && (
          <li>{label("没有匹配的城市", "No matching cities")}</li>
        )}
      </ul>
    </section>
  );
}
