import { useState } from "react";
import { Archive, Mail, MailOpen } from "lucide-react";
import {
  GlassList,
  GlassListSection,
  GlassListRow,
} from "@bitoflab/liquid-glass-react";
import { Scene, label, keepNextTap } from "./ios";

export default function Inbox() {
  const [read, setRead] = useState(false);
  const [archived, setArchived] = useState(false);
  const toggle = read
    ? label("标为未读", "Mark unread")
    : label("标为已读", "Mark read");
  const archive = label("归档", "Archive");
  return (
    <Scene name="swipe" bitoflab>
      <h2>{label("收件箱", "Inbox")}</h2>
      {archived && (
        <div className="rg-row rg-panel">
          <span role="status">{label("邮件已归档", "Archived")}</span>
          <button
            className="ig-action"
            type="button"
            onClick={() => setArchived(false)}
          >
            {label("撤销", "Undo")}
          </button>
        </div>
      )}
      <div ref={keepNextTap} hidden={archived}>
        <GlassList background={false}>
          <GlassListSection>
            <GlassListRow
              label={label("摄影社", "Photo Club")}
              subtitle={label(
                "海边散步 · 周六 09:30",
                "Coastal walk · Sat 09:30",
              )}
              icon={read ? <MailOpen /> : <Mail />}
              tint={read ? "#929399" : "#007aff"}
              fullSwipe
              chevron={false}
              onClick={() => setRead(!read)}
              leadingActions={[
                {
                  label: toggle,
                  icon: read ? Mail : MailOpen,
                  tint: "#007aff",
                },
              ]}
              trailingActions={[
                { label: archive, icon: Archive, tint: "#ec8913" },
              ]}
              onAction={(_, side) =>
                side === "leading" ? setRead(!read) : setArchived(true)
              }
            />
          </GlassListSection>
        </GlassList>
      </div>
      {!archived && (
        <div className="rg-row">
          <small>
            {label(
              "左滑归档 · 右滑标记",
              "Swipe left to archive, right to mark",
            )}
          </small>
        </div>
      )}
    </Scene>
  );
}
