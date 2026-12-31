import { useState } from "react";
import { ContextMenu } from "@onlymoein/liquidglass";
import { Bookmark, FileText, Pin } from "lucide-react";
import { Scene, label } from "./ios";

// A synthetic click after a long press would land on the newly opened backdrop.
function keepMenuOpen(button: HTMLButtonElement | null) {
  if (!button) return;
  const finish = (event: TouchEvent) => {
    if (event.cancelable && button.getAttribute("aria-expanded") === "true")
      event.preventDefault();
  };
  button.addEventListener("touchend", finish, { passive: false });
  return () => button.removeEventListener("touchend", finish);
}

export default function NoteMenu() {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [saved, setSaved] = useState(false);
  const title = label("旅行清单", "Trip checklist");
  return (
    <Scene name="context">
      <ContextMenu
        open={open}
        onOpenChange={setOpen}
        aria-label={title}
        items={[
          {
            label: pinned ? label("取消置顶", "Unpin") : label("置顶", "Pin"),
            icon: <Pin />,
            onSelect: () => setPinned(!pinned),
          },
          {
            label: saved
              ? label("取消收藏", "Remove bookmark")
              : label("收藏", "Bookmark"),
            icon: <Bookmark />,
            onSelect: () => setSaved(!saved),
          },
        ]}
      >
        <button
          ref={keepMenuOpen}
          className="ig-note"
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <FileText />
          {title}
          {pinned && <Pin aria-label={label("已置顶", "Pinned")} />}
          {saved && <Bookmark aria-label={label("已收藏", "Saved")} />}
        </button>
      </ContextMenu>
      <small style={{ visibility: open ? "hidden" : "visible" }}>
        {label("长按或右键打开菜单", "Hold or right-click for actions")}
      </small>
    </Scene>
  );
}
