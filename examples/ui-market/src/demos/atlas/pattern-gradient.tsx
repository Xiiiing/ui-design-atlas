import { useState } from "react";
import { locale } from "../../archive/i18n";
import "./patterns.css";

export default function GradientBackdrop() {
  const zh = locale !== "en";
  const [palette, setPalette] = useState("dusk");
  const [playing, setPlaying] = useState(false);

  return (
    <section
      className="atlas-pattern atlas-pattern-gradient"
      data-palette={palette}
      data-playing={playing}
      aria-labelledby="gradient-heading"
    >
      <h1 id="gradient-heading">{zh ? "流动渐变" : "Gradient in motion"}</h1>
      <div className="atlas-pattern-gradient-controls">
        <label htmlFor="gradient-palette">{zh ? "配色" : "Palette"}</label>
        <select
          id="gradient-palette"
          value={palette}
          onChange={(event) => setPalette(event.target.value)}
        >
          <option value="dusk">{zh ? "暮光" : "Dusk"}</option>
          <option value="tide">{zh ? "潮汐" : "Tide"}</option>
          <option value="ember">{zh ? "余烬" : "Ember"}</option>
        </select>
        <button type="button" onClick={() => setPlaying(!playing)}>
          {playing ? (zh ? "暂停" : "Pause") : zh ? "播放" : "Play"}
        </button>
      </div>
    </section>
  );
}
