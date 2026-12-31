import { useState } from "react";
import { ArrowUpDown, Check } from "lucide-react";
import { Sheet } from "../../vendor/ios27/components/Sheet/Sheet";
import { Button } from "../../vendor/ios27/components/Button/Button";
import { label } from "./shared";

export default function AlbumOrder() {
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState(0);
  const choices = [
    label("最新优先", "Newest first"),
    label("最早优先", "Oldest first"),
    label("按名称", "By name"),
  ];
  return (
    <section className="ios-study albums" data-localized>
      <h1>{label("相册", "Albums")}</h1>
      <Button
        variant="liquid-glass"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <ArrowUpDown size={19} />
        {choices[order]}
      </Button>
      <Sheet
        data-localized
        open={open}
        onChange={setOpen}
        detent="medium"
        title={label("排序方式", "Sort by")}
      >
        {choices.map((choice, index) => (
          <button
            key={choice}
            aria-pressed={order === index}
            onClick={() => {
              setOrder(index);
              setOpen(false);
            }}
          >
            {choice}
            {order === index && <Check aria-hidden="true" size={19} />}
          </button>
        ))}
        <button onClick={() => setOpen(false)}>
          {label("取消", "Cancel")}
        </button>
      </Sheet>
    </section>
  );
}
