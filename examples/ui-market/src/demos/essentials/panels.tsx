import { Group, Panel as Pane, Separator } from "react-resizable-panels";
import { GripVertical } from "lucide-react";
import { label, Panel } from "./shared";

export default function SplitWorkspace() {
  return (
    <Panel title={label("阅读工作区", "Reading workspace")}>
      <div className="h-48 overflow-hidden rounded-xl border border-(--line)">
        <Group orientation="horizontal">
          <Pane defaultSize="36%" minSize="28%" id="outline">
            <div className="h-full overflow-auto bg-(--wash) p-3 text-(--subtle)">
              <div className="mb-3 text-xs font-medium uppercase tracking-wider">
                {label("目录", "Index")}
              </div>
              <ol className="grid gap-3 break-words">
                <li className="font-semibold text-(--accent)">
                  {label("构图", "Layout")}
                </li>
                <li>{label("排版", "Type")}</li>
                <li>{label("颜色", "Color")}</li>
              </ol>
            </div>
          </Pane>
          <Separator
            aria-label={label("调整栏宽", "Resize columns")}
            className="grid w-3 place-items-center bg-(--line) focus-visible:bg-(--tint)"
          >
            <GripVertical size={12} aria-hidden />
          </Separator>
          <Pane minSize="38%" id="article">
            <article className="h-full overflow-auto p-4">
              <h2 className="mb-2 text-xl font-semibold">
                {label("构图", "Layout")}
              </h2>
              <p className="text-(--subtle)">
                {label(
                  "先为正文留出舒适的阅读宽度，再用余下的空间安排目录。",
                  "Start with a comfortable line length, then use the remaining space for the outline.",
                )}
              </p>
            </article>
          </Pane>
        </Group>
      </div>
      <p className="caption">
        {label(
          "拖动分隔条，或聚焦后按左右键。",
          "Drag the divider or focus it and use the arrow keys.",
        )}
      </p>
    </Panel>
  );
}
