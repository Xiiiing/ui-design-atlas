import Select from "react-select";
import { useState } from "react";
import { label, Panel } from "./shared";

export default function TopicSelect() {
  const topics = [
    ["motion", "动效", "Motion"],
    ["icons", "图标", "Icons"],
    ["type", "排版", "Typography"],
    ["color", "色彩", "Color"],
    ["layout", "布局", "Layout"],
    ["access", "无障碍", "Accessibility"],
  ].map(([value, zh, en]) => ({
    value,
    label: label(zh, en),
    keywords: [zh, en].join(" "),
  }));
  const [chosen, setChosen] = useState<readonly (typeof topics)[number][]>(
    topics.slice(0, 2),
  );
  return (
    <Panel
      title={label("感兴趣的主题", "Topics of interest")}
      aside={
        <output className="caption">
          {chosen.length} / {topics.length}
        </output>
      }
    >
      <Select
        isMulti
        aria-label={label("选择主题", "Choose topics")}
        options={topics}
        value={chosen}
        onChange={setChosen}
        closeMenuOnSelect={false}
        placeholder={label("搜索主题…", "Search topics…")}
        noOptionsMessage={() => label("没有更多匹配项", "No further matches")}
        filterOption={({ data }, query) =>
          data.keywords.toLowerCase().includes(query.toLowerCase().trim())
        }
        menuPortalTarget={document.body}
        menuPosition="fixed"
        menuPlacement="auto"
        minMenuHeight={96}
        maxMenuHeight={180}
        unstyled
        classNames={{
          control: ({ isFocused }) =>
            "min-h-12 cursor-text rounded-xl border p-1.5 " +
            (isFocused ? "border-(--accent)" : "border-(--line)"),
          placeholder: () => "px-2 text-(--subtle)",
          input: () => "px-1",
          valueContainer: () => "gap-1",
          multiValue: () =>
            "items-center rounded-lg bg-(--tint) pl-2 text-(--accent)",
          multiValueRemove: () => "cursor-pointer p-2",
          clearIndicator: () => "cursor-pointer p-1",
          dropdownIndicator: () => "cursor-pointer p-1",
          menu: () =>
            "my-1 overflow-hidden rounded-xl border bg-popover p-1 text-sm text-popover-foreground shadow-lg",
          option: ({ isFocused }) =>
            "cursor-pointer rounded-lg p-2 " + (isFocused ? "bg-muted" : ""),
          noOptionsMessage: () => "p-2",
        }}
      />
      <p className="caption">
        {label(
          "可用中英文搜索，按退格键移除末项。",
          "Search in English or Chinese. Backspace removes the last tag.",
        )}
      </p>
    </Panel>
  );
}
