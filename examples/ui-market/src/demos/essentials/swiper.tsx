import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Keyboard, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { useState } from "react";
import { useReducedMotion } from "motion/react";
import { label, Panel } from "./shared";

export default function OnboardingSlides() {
  const slides = [
    [label("收集灵感", "Collect ideas"), "#193f45", "#80d7c2"],
    [label("归类整理", "Organize"), "#3a2e60", "#c9b9ff"],
    [label("分享作品", "Share work"), "#56292b", "#ffba99"],
  ];
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  return (
    <Panel
      title={label("快速入门", "Quick start")}
      aside={
        <output className="caption">
          {current + 1} / {slides.length}
        </output>
      }
    >
      <Swiper
        className="w-full rounded-xl [--swiper-pagination-color:white] [--swiper-pagination-bullet-inactive-color:white] [--swiper-pagination-bullet-inactive-opacity:0.45]"
        modules={[Keyboard, Pagination, A11y]}
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        speed={reduced ? 0 : 380}
        a11y={{
          paginationBulletMessage: label(
            "前往第 {{index}} 张",
            "Go to slide {{index}}",
          ),
        }}
        onSlideChange={(api) => setCurrent(api.activeIndex)}
      >
        {slides.map(([name, background, ink], i) => (
          <SwiperSlide key={name}>
            <div
              className="grid h-56 justify-items-center content-center gap-3 pb-6 text-white"
              style={{ background }}
            >
              <svg width="140" height="100" viewBox="0 0 140 100" aria-hidden>
                {[0, 1, 2, 3, 4].map((j) => (
                  <rect
                    key={j}
                    x={46}
                    y={10}
                    width={48}
                    height={80}
                    rx={i === 2 ? 24 : 7}
                    fill={ink}
                    opacity={0.28 + j * 0.17}
                    transform={
                      i === 0
                        ? "rotate(" + (j - 2) * 31 + " 70 50)"
                        : i === 1
                          ? "translate(" + (j - 2) * 15 + " 0)"
                          : "rotate(" + (j - 2) * 34 + " 70 70) scale(1 0.82)"
                    }
                  />
                ))}
              </svg>
              <h2 className="text-xl font-semibold">{name}</h2>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </Panel>
  );
}
