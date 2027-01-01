import { useId } from "react";

// Local scenery keeps the same detail behind the lens when previewed offline.
export function Landscape({
  scene,
  night,
}: {
  scene: "coast" | "alpine" | "forest" | "night";
  night: boolean;
}) {
  const id = useId();
  const sky = id + "-sky";
  const lake = id + "-lake";
  const ridge = id + "-ridge";
  const trees = id + "-trees";
  const sunX = scene === "coast" ? 124 : 278;
  const pineCount = scene === "forest" ? 52 : 22;

  return (
    <svg
      className="scenic-view"
      viewBox="0 0 400 300"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor={night ? "#102148" : "var(--sky)"} />
          <stop offset=".53" stopColor={night ? "#465f99" : "var(--mist)"} />
          <stop offset=".92" stopColor={night ? "#db99ac" : "#ffe4bd"} />
        </linearGradient>
        <linearGradient id={lake} x2=".25" y2="1">
          <stop stopColor={night ? "#889ddb" : "var(--mist)"} />
          <stop offset="1" stopColor={night ? "#0b2550" : "var(--water)"} />
        </linearGradient>
        <g id={ridge}>
          {scene === "alpine" && (
            <>
              <path
                fill="#7a8ec0"
                d="M0 132 79 56 88 62 106 43 145 84 152 79 190 106 221 88 233 94 247 86 306 143V158H0Z"
              />
              <path
                fill="#405e97"
                d="m106 43 39 41 7-5 38 27 31-18 12 6 14-8 59 57V158H199l-67-51 5-1-16-30Z"
              />
              <path
                fill="#fff3dc"
                d="M51 83 79 56 88 62 106 43 145 84 122 68 129 81 108 58 100 81 99 65 74 94 84 69 78 65ZM194 104 221 88 233 94 247 86 264 103 246 94 250 101 225 96 213 103 216 96Z"
              />
            </>
          )}
          {scene !== "coast" && (
            <path
              fill="var(--slopes)"
              d="M0 85Q64 90 152 131L202 158Q247 128 284 101T400 62V163H0Z"
            />
          )}
          <path
            fill="var(--far)"
            d="M0 99Q32 95 86 123T226 158H0ZM400 84Q368 80 308 120T212 158H400Z"
          />
          <path
            fill="var(--near)"
            d="M0 118Q45 117 75 137T168 158H0ZM400 115Q367 109 333 133T270 158H400Z"
          />
          {scene !== "coast" && (
            <g id={trees} fill="var(--near)">
              {Array.from({ length: pineCount }, (_, i) => {
                const x = (i * 109) % 104;
                const h =
                  (1 - x / 120) *
                  (12 + ((i * 13) % 27)) *
                  (scene === "forest" ? 2 : 1);
                return (
                  <path
                    key={i}
                    transform={`translate(${x} ${122 + x * 0.36}) scale(${h / 36})`}
                    d="M0-36 4-19 2-19 6-7 4-7 8 6H-8L-4-7H-6L-2-19H-4Z"
                  />
                );
              })}
            </g>
          )}
          {scene !== "coast" && (
            <use href={"#" + trees} transform="translate(400 -2) scale(-1 1)" />
          )}
        </g>
      </defs>
      <path fill={"url(#" + sky + ")"} d="M0 0H400V160H0Z" />
      {night &&
        Array.from({ length: 52 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 79) % 400}
            cy={(i * i * 7) % 99}
            r={i % 4 ? 0.6 : 1}
            fill="white"
            opacity=".8"
          />
        ))}
      <circle cx={sunX} cy="75" r="33" fill="#fff0cc" opacity=".17" />
      <circle cx={sunX} cy="75" r="21" fill="#fff8db" />
      <path fill={"url(#" + lake + ")"} d="M0 155H400V300H0Z" />
      <use href={"#" + ridge} opacity={night ? 0.78 : 1} />
      <use
        href={"#" + ridge}
        transform="translate(0 316) scale(1 -1)"
        opacity=".38"
      />
      <g fill="#fffceb" opacity=".55">
        {Array.from({ length: 34 }, (_, i) => (
          <rect
            key={i}
            x={(i * 137) % 400}
            y={159 + ((i * 11) % 140)}
            width={8 + ((i * 7) % 37)}
            height={i % 3 ? 1 : 1.5}
            rx="1"
          />
        ))}
        <path
          d={`M${sunX - 26} 159h52l-21 2h9l-53 1ZM${sunX - 15} 166h53l-42 2ZM${sunX - 33} 172h46l-25 2Z`}
        />
      </g>
    </svg>
  );
}
