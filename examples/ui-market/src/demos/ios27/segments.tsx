import { useState, type CSSProperties, type PointerEvent } from "react";
import { SegmentedControl } from "../../vendor/ios27/components/SegmentedControl/SegmentedControl";
import { label } from "./shared";

const series = [
  [24, 43, 30, 62, 89, 25, 41, 54, 39, 78, 31, 18],
  [74, 52, 85, 65, 96, 52, 37],
  [56, 75, 44, 65, 77, 36, 65, 53, 82, 94, 59, 72],
];

// The tab buttons keep their normal keyboard behavior. Only the lens moves
// between stops during a drag, so the live chart announces one change on release.
function PeriodPicker({
  periods,
  selected,
  onChange,
}: {
  periods: string[];
  selected: number;
  onChange: (index: number) => void;
}) {
  const [drag, setDrag] = useState<{ id: number; position: number } | null>(
    null,
  );

  function position(event: PointerEvent<HTMLDivElement>) {
    const track = event.currentTarget.getBoundingClientRect();
    const index =
      ((event.clientX - track.left) / track.width) * periods.length - 0.5;
    return Math.max(0, Math.min(periods.length - 1, index));
  }

  function cancel(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== drag?.id) return;
    setDrag(null);
    syncFocus(event.currentTarget, selected);
  }

  function syncFocus(track: HTMLDivElement, index: number) {
    // A touch drag or interrupted scroll should not pull focus into the tabs.
    if (!track.contains(document.activeElement)) return;
    const tabs = track.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[index].focus({ preventScroll: true });
  }

  return (
    <SegmentedControl
      aria-label={label("时间范围", "Period")}
      segments={periods}
      selected={selected}
      onChange={onChange}
      data-dragging={drag ? "" : undefined}
      style={{ "--selection": drag?.position ?? selected } as CSSProperties}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0 || drag) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDrag({ id: event.pointerId, position: Math.round(position(event)) });
      }}
      onPointerMove={(event) => {
        if (event.pointerId !== drag?.id) return;
        setDrag({ ...drag, position: position(event) });
      }}
      onPointerUp={(event) => {
        if (event.pointerId !== drag?.id) return;
        const index = Math.round(position(event));
        setDrag(null);
        onChange(index);
        syncFocus(event.currentTarget, index);
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={cancel}
      onKeyDownCapture={(event) => {
        if (drag && event.key === "Escape") {
          event.preventDefault();
          setDrag(null);
          syncFocus(event.currentTarget, selected);
        }
      }}
    />
  );
}

export default function Activity() {
  const [period, setPeriod] = useState(1);
  const periods = [
    label("日", "Day"),
    label("周", "Week"),
    label("年", "Year"),
  ];
  const steps = [6280, 46100, 2309000];
  return (
    <section className="ios-study activity" data-localized>
      <PeriodPicker periods={periods} selected={period} onChange={setPeriod} />
      <div
        className="grouped"
        role="tabpanel"
        aria-live="polite"
        aria-label={periods[period]}
      >
        <h1>{label("步数", "Steps")}</h1>
        <strong>{steps[period].toLocaleString("en-US")}</strong>
        <div aria-hidden="true">
          {series[period].map((height, i) => (
            <i key={i} style={{ height: height + "%" }} />
          ))}
        </div>
      </div>
    </section>
  );
}
