import { useState } from "react";
import { LiquentProvider, Stepper } from "liquent";
import { Ticket } from "lucide-react";
import { Stage, label } from "./shared";

export default function TicketCount() {
  const [count, setCount] = useState(2);
  const title = label("成人票", "Adults");
  return (
    <Stage scene="rg-tickets">
      <div className="rg-panel">
        <h3>
          <Ticket size={20} />
          {label("美术馆门票", "Gallery admission")}
        </h3>
        <div className="rg-row">
          <strong>
            {title} × {count}
          </strong>
          <LiquentProvider
            labels={{
              decrease: label("减少", "Decrease"),
              increase: label("增加", "Increase"),
            }}
          >
            <Stepper
              size="lg"
              aria-label={title}
              min={1}
              max={6}
              value={count}
              onValueChange={setCount}
            />
          </LiquentProvider>
        </div>
        <div className="rg-row">
          <small>{label("合计", "Total")}</small>
          <output>¥{count * 60}</output>
        </div>
      </div>
    </Stage>
  );
}
