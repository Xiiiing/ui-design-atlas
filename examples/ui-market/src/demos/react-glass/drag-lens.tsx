import { GlassLens } from "../../vendor/glassyui/glass-lens";
import { Stage, label } from "./drag";

// A self-contained map with no IDs: the lens renders the same scene twice.
export default function MapLens() {
  return (
    <Stage scene="ld ld-map">
      <GlassLens
        size={110}
        zoom={1.85}
        label={label("地图放大镜", "Map magnifier")}
        defaultPosition={{ x: 0.53, y: 0.46 }}
      >
        <svg
          viewBox="0 0 320 202"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden
        >
          <path
            fill="var(--park)"
            d="M0 9h57q9 0 9 9v68H0zM246 85h74v79h-74zM134 150h62v52h-62z"
          />
          <g stroke="var(--road)" strokeWidth="6" fill="none">
            {[31, 70, 105, 136, 195, 241, 281].map((x) => (
              <path key={x} d={"M" + x + " 0v202"} />
            ))}
            {[20, 55, 87, 116, 150, 183].map((y) => (
              <path key={y} d={"M0 " + y + "h320"} />
            ))}
            <path strokeWidth="12" d="M-24 176L135 87H240L336 0" />
            <path
              stroke="var(--river)"
              strokeWidth="31"
              d="M-8 48C114 25 86 190 207 151S278 145 333 197"
            />
            <path strokeWidth="9" d="M70 9v120l36 22h134M195 46v160" />
            <path
              stroke="#448aff"
              strokeWidth="5"
              d="M31 150l105-63h105v29h40"
            />
          </g>
          <g
            fill="var(--rg-ink)"
            textAnchor="middle"
            fontSize="12"
            fontWeight="600"
          >
            <text x="166" y="73">
              {label("北站", "North")}
            </text>
            <text x="55" y="111">
              {label("花园", "Park")}
            </text>
            <text x="263" y="42">
              {label("港口", "Port")}
            </text>
          </g>
          <circle
            fill="#307fff"
            cx="31"
            cy="150"
            r="7"
            stroke="white"
            strokeWidth="3"
          />
          <circle
            fill="#ff4349"
            cx="281"
            cy="116"
            r="7"
            stroke="white"
            strokeWidth="3"
          />
          <circle
            fill="white"
            stroke="#3b83ff"
            strokeWidth="3"
            cx="166"
            cy="87"
            r="5"
          />
        </svg>
      </GlassLens>
    </Stage>
  );
}
