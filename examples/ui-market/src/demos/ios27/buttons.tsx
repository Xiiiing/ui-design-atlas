import { useState } from "react";
import { Check, Heart, Plus } from "lucide-react";
import { Button } from "../../vendor/ios27/components/Button/Button";
import { label } from "./shared";

export default function PhotoActions() {
  const [liked, like] = useState(false);
  const [saved, save] = useState(false);
  return (
    <section className="ios-study actions" data-localized>
      <Button
        variant="liquid-glass"
        aria-label={label("喜欢", "Like")}
        aria-pressed={liked}
        onClick={() => like(!liked)}
      >
        <Heart fill={liked ? "currentColor" : "none"} />
      </Button>
      <Button
        variant="filled"
        aria-pressed={saved}
        onClick={() => save(!saved)}
      >
        {saved ? <Check size={21} /> : <Plus size={21} />}
        {saved ? label("已添加", "Added") : label("添加到相册", "Add to album")}
      </Button>
    </section>
  );
}
