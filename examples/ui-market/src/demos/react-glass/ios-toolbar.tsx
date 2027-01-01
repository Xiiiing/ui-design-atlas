import { useState } from "react";
import { AlignLeft, AlignCenter, AlignRight, Bold, Italic } from "lucide-react";
import {
  GlassToolbar,
  ToolbarGroup,
  ToolbarItem,
  ToolbarSpacer,
} from "../../vendor/freedesignmd/glass-toolbar";
import { Scene, label, useTone } from "./ios";

export default function FormatTools() {
  const [align, setAlign] = useState("center");
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  return (
    <Scene name="toolbar">
      <p
        style={{
          textAlign:
            align === "left" ? "left" : align === "right" ? "right" : "center",
          fontWeight: bold ? 720 : 400,
          fontStyle: italic ? "italic" : "normal",
        }}
      >
        {label("海风来信", "Sea breeze")}
      </p>
      <GlassToolbar
        label={label("排版", "Format")}
        tooltips="above"
        tone={useTone()}
      >
        <ToolbarGroup selectable value={align} onChange={setAlign}>
          <ToolbarItem
            id="left"
            label={label("左对齐", "Left")}
            icon={<AlignLeft />}
          />
          <ToolbarItem
            id="center"
            label={label("居中", "Center")}
            icon={<AlignCenter />}
          />
          <ToolbarItem
            id="right"
            label={label("右对齐", "Right")}
            icon={<AlignRight />}
          />
        </ToolbarGroup>
        <ToolbarSpacer />
        <ToolbarGroup>
          <ToolbarItem
            id="bold"
            label={label("粗体", "Bold")}
            icon={<Bold />}
            pressed={bold}
            onClick={() => setBold(!bold)}
          />
          <ToolbarItem
            id="italic"
            label={label("斜体", "Italic")}
            icon={<Italic />}
            pressed={italic}
            onClick={() => setItalic(!italic)}
          />
        </ToolbarGroup>
      </GlassToolbar>
    </Scene>
  );
}
