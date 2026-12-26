import NumberFlow from "@number-flow/react";
import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { label, Panel } from "./shared";

export default function SeatTotal() {
  const [seats, setSeats] = useState(8);
  return (
    <Panel
      title={label("每月合计", "Monthly total")}
      aside={<span className="caption">USD</span>}
    >
      <div className="rounded-xl bg-(--tint) px-4 py-5 text-(--accent)">
        <div className="text-[clamp(2rem,10vw,3.2rem)] leading-tight font-semibold tracking-tight tabular-nums">
          <NumberFlow
            role="img"
            aria-label={"$" + (seats * 12).toLocaleString("en-US")}
            value={seats * 12}
            format={{
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 0,
            }}
            locales="en-US"
            respectMotionPreference
          />
        </div>
        <p className="mt-1">
          $12 × {seats} {label("个席位", "seats")}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span>{label("团队席位", "Team seats")}</span>
        <div className="flex items-center gap-3">
          <button
            className="action"
            disabled={seats === 1}
            aria-label={label("减少席位", "Remove seat")}
            onClick={() => setSeats(seats - 1)}
          >
            <Minus size={16} />
          </button>
          <output className="min-w-5 text-center tabular-nums">{seats}</output>
          <button
            className="action"
            disabled={seats === 99}
            aria-label={label("增加席位", "Add seat")}
            onClick={() => setSeats(seats + 1)}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </Panel>
  );
}
