import { useState } from "react";
import { NotebookPen } from "lucide-react";
import { Alert } from "../../vendor/ios27/components/Alert/Alert";
import { Button } from "../../vendor/ios27/components/Button/Button";
import { label } from "./shared";

export default function DraftAlert() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <section className="ios-study draft" data-localized>
      <NotebookPen aria-hidden="true" size={38} />
      <h1 aria-live="polite">
        {deleted
          ? label("草稿已删除", "Draft deleted")
          : label("旅行笔记", "Travel notes")}
      </h1>
      <Button
        variant="liquid-glass"
        onClick={() => (deleted ? setDeleted(false) : setOpen(true))}
      >
        {deleted ? label("撤销", "Undo") : label("删除草稿", "Delete draft")}
      </Button>
      <Alert
        data-localized
        open={open}
        onChange={setOpen}
        title={label("删除草稿？", "Delete draft?")}
        message={label(
          "将从旅行笔记中移除此草稿。",
          "This draft will be removed from Travel notes.",
        )}
        actions={[
          {
            label: label("取消", "Cancel"),
            style: "cancel",
            onClick: () => {},
          },
          {
            label: label("删除", "Delete"),
            style: "destructive",
            onClick: () => setDeleted(true),
          },
        ]}
      />
    </section>
  );
}
