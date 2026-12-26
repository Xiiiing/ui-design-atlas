import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { label, Panel } from "./shared";

export default function PaletteCarousel() {
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    containScroll: false,
    breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } },
  });
  const [current, setCurrent] = useState(0);
  const palettes = [
    [label("落日", "Sunset"), "#493f74", "#ad6075", "#f28961", "#ffd693"],
    [label("深海", "Deep sea"), "#14304f", "#186a85", "#62bdba", "#cfecc7"],
    [label("苔原", "Tundra"), "#233d35", "#61816d", "#b5bc75", "#f3eac8"],
    [label("暮光", "Twilight"), "#271c52", "#754593", "#ba85cb", "#efd5ff"],
  ];
  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap());
    update();
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);
  return (
    <Panel
      title={label("自然色谱", "Field palettes")}
      aside={<span className="caption tabular-nums">0{current + 1} / 04</span>}
    >
      <div
        ref={viewport}
        className="overflow-hidden rounded-xl"
        role="group"
        aria-label={label("色板轮播", "Palette carousel")}
      >
        <div className="flex touch-pan-y cursor-grab active:cursor-grabbing">
          {palettes.map(([name, ...colors], index) => (
            <div
              key={name}
              aria-hidden={current !== index}
              className="basis-[88%] shrink-0 pr-2"
            >
              <div className="flex h-36 overflow-hidden rounded-xl">
                {colors.map((color) => (
                  <div
                    key={color}
                    style={{ background: color }}
                    className="grow"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <output className="mr-auto font-medium">{palettes[current][0]}</output>
        <button
          aria-label={label("上一组", "Previous palette")}
          className="action"
          disabled={!current}
          onClick={() => api?.scrollPrev()}
        >
          <ArrowLeft size={17} />
        </button>
        <button
          aria-label={label("下一组", "Next palette")}
          className="action"
          disabled={current === palettes.length - 1}
          onClick={() => api?.scrollNext()}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </Panel>
  );
}
