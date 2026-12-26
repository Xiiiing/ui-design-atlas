import { useState, type CSSProperties } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { enUS, zhCN } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { locale } from "../../archive/i18n";
import { label, Panel } from "./shared";

const start = new Date(2026, 9, 12);
const day = "min(11vw, 42px)";
const calendarStyle = {
  margin: "auto",
  "--rdp-accent-color": "#5145bc",
  "--rdp-accent-background-color": "var(--tint)",
  "--rdp-day-width": day,
  "--rdp-day-height": day,
  "--rdp-day_button-width": day,
  "--rdp-day_button-height": day,
  "--rdp-today-color": "var(--accent)",
} as CSSProperties;

export default function ReviewDates() {
  const [range, setRange] = useState<DateRange | undefined>({
    from: start,
    to: new Date(2026, 9, 16),
  });
  const format = (value: Date) =>
    value.toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  return (
    <Panel
      title={label("评审日期", "Review dates")}
      aside={
        <button
          className="action"
          disabled={!range?.from}
          onClick={() => setRange(undefined)}
        >
          {label("清空", "Clear")}
        </button>
      }
    >
      <DayPicker
        mode="range"
        defaultMonth={start}
        weekStartsOn={1}
        style={calendarStyle}
        locale={locale === "en" ? enUS : zhCN}
        selected={range}
        onSelect={setRange}
      />
      <output className="caption text-center tabular-nums">
        {range?.from
          ? format(range.from) +
            " – " +
            (range.to ? format(range.to) : label("结束日期", "End date"))
          : label("请选择起始日期", "Choose a start date")}
      </output>
    </Panel>
  );
}
