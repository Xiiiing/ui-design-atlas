import { SegmentedControl } from "@onlymoein/liquidglass";
import { Periods } from "./periods";

export default function OnlyMoeinPeriods() {
  return (
    <Periods source="onlymoein">
      {(props) => <SegmentedControl {...props} />}
    </Periods>
  );
}
