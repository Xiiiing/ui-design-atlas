import { SegmentedControl } from "liquent";
import { Periods } from "./periods";

export default function LiquentPeriods() {
  return (
    <Periods source="liquent">
      {(props) => <SegmentedControl size="lg" {...props} />}
    </Periods>
  );
}
