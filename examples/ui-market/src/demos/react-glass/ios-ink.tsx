import { useState } from "react";
import { GlassSignature } from "@bitoflab/liquid-glass-react";
import { Scene, label } from "./ios";

export default function Drawing() {
  const [drawing, setDrawing] = useState("");
  return (
    <Scene name="ink" bitoflab>
      {drawing ? (
        <div className="ig-drawing">
          <img alt={label("手写预览", "Drawing preview")} src={drawing} />
          <button
            type="button"
            className="ig-action"
            onClick={() => setDrawing("")}
          >
            {label("重新绘制", "Draw again")}
          </button>
        </div>
      ) : (
        <GlassSignature
          lineWidth={3}
          penColor="#3185f5"
          labels={{
            label: label("画板", "Sketch pad"),
            placeholder: label("在此涂鸦", "Draw here"),
            clear: label("清除", "Clear"),
            undo: label("撤销", "Undo"),
            confirm: label("预览", "Preview"),
            status: (n) => label(n + " 笔", n + " strokes"),
          }}
          onSubmit={({ image }) => setDrawing(image)}
        />
      )}
    </Scene>
  );
}
