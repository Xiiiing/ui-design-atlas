import toast, { Toaster } from "react-hot-toast";
import { FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { label, Panel } from "./shared";

const draftId = "draft";
export default function SaveToast() {
  const timer = useRef<number>(undefined);
  const [busy, setBusy] = useState(false);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      toast.remove(draftId);
    },
    [],
  );
  function save(fail: boolean) {
    setBusy(true);
    toast.loading(label("正在保存…", "Saving…"), { id: draftId });
    timer.current = window.setTimeout(() => {
      setBusy(false);
      if (fail)
        toast.error(label("保存失败，请重试。", "Save failed. Try again."), {
          id: draftId,
        });
      else toast.success(label("草稿已保存", "Draft saved"), { id: draftId });
    }, 950);
  }
  return (
    <Panel title={label("文档草稿", "Document draft")}>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 2600,
          style: { background: "var(--ink)", color: "var(--surface)" },
        }}
      />
      <div className="flex items-center gap-3 rounded-xl bg-(--wash) p-3">
        <FileText className="text-(--accent)" size={28} aria-hidden />
        <div>
          <strong>Notes.md</strong>
          <p className="caption">{label("模拟保存", "Simulated save")}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          className="action primary grow"
          disabled={busy}
          onClick={() => save(false)}
        >
          {label("保存草稿", "Save draft")}
        </button>
        <button
          className="action grow"
          disabled={busy}
          onClick={() => save(true)}
        >
          {label("模拟失败", "Simulate failure")}
        </button>
      </div>
    </Panel>
  );
}
