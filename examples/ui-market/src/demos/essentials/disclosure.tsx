import {
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { ChevronDown } from "lucide-react";
import { label, Panel } from "./shared";

export default function ExportHelp() {
  const topics = [
    [
      label("应该选择哪种格式？", "Which format should I use?"),
      label(
        "图标用 SVG，界面截图用 PNG，照片用 JPEG。",
        "Choose SVG for icons, PNG for screenshots, and JPEG for photos.",
      ),
    ],
    [
      label("如何保留透明背景？", "Can I keep transparency?"),
      label(
        "选择 PNG 或 SVG，并在导出前隐藏底色。",
        "Use PNG or SVG and hide the background before exporting.",
      ),
    ],
    [
      label("什么时候用两倍尺寸？", "When should I export at 2×?"),
      label(
        "在高像素密度屏幕上展示位图时，可以按两倍尺寸导出。",
        "Export at twice the display size for a high-density screen.",
      ),
    ],
  ];
  return (
    <Panel title={label("导出指南", "Export guide")}>
      <div className="divide-y divide-(--line)">
        {topics.map(([question, answer], i) => (
          <Disclosure key={question} as="div" defaultOpen={!i}>
            <DisclosureButton className="group flex min-h-12 w-full items-center justify-between gap-2 text-left font-medium">
              {question}
              <ChevronDown
                size={18}
                className="shrink-0 text-(--accent) transition-transform group-data-open:rotate-180"
                aria-hidden
              />
            </DisclosureButton>
            <DisclosurePanel
              transition
              className="pb-4 pr-6 text-(--subtle) transition duration-150 data-closed:-translate-y-1 data-closed:opacity-0"
            >
              {answer}
            </DisclosurePanel>
          </Disclosure>
        ))}
      </div>
    </Panel>
  );
}
