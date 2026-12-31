import { useState, useEffect } from "react";
import { GlassDownloadButton } from "@bitoflab/liquid-glass-react";
import { MountainSnow } from "lucide-react";
import { Scene, label } from "./ios";

export default function AppInstall() {
  const [percent, setPercent] = useState(0);
  const [open, setOpen] = useState(false);
  const running = percent > 0 && percent < 100;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setPercent((n) => Math.min(100, n + 2)),
      100,
    );
    return () => window.clearInterval(timer);
  }, [running]);
  return (
    <Scene name="download" bitoflab>
      {open ? (
        <div className="ig-open">
          <MountainSnow size={48} />
          <h2>{label("山间步道", "Trail Notes")}</h2>
          <button
            className="ig-action"
            type="button"
            onClick={() => {
              setOpen(false);
              setPercent(0);
            }}
          >
            {label("回到商店", "Back to store")}
          </button>
        </div>
      ) : (
        <div className="rg-panel">
          <div className="ig-app">
            <MountainSnow size={32} />
          </div>
          <div>
            <strong>{label("山间步道", "Trail Notes")}</strong>
            <small>
              {running
                ? percent + "%"
                : label("户外 · 模拟下载", "Demo download")}
            </small>
          </div>
          <GlassDownloadButton
            state={running ? "loading" : percent === 100 ? "done" : "idle"}
            progress={percent / 100}
            labels={{
              get: label("获取", "Get"),
              open: label("打开", "Open"),
              stop: label("停止下载", "Stop download"),
            }}
            onStart={() => setPercent(2)}
            onStop={() => setPercent(0)}
            onOpen={() => setOpen(true)}
          />
        </div>
      )}
    </Scene>
  );
}
