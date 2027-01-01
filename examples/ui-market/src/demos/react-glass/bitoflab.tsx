import { GlassSegmented } from "@bitoflab/liquid-glass-react";
import { Periods } from "./periods";

export default function BitoflabPeriods() {
  return (
    <Periods source="bitoflab">
      {(props) => (
        <GlassSegmented
          options={props.items}
          value={props.value}
          label={props["aria-label"]}
          onChange={(next) => props.onValueChange(String(next))}
          style={{ width: "100%" }}
        />
      )}
    </Periods>
  );
}
