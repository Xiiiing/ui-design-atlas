import Markdown from "react-markdown";
import { useState } from "react";
import { label, Panel } from "./shared";

export default function MarkdownPreview() {
  const [text, setText] = useState(
    label(
      "## 本周进度\n\n已完成 **原型** 和 `tokens`。\n\n- 评审\n- 交付",
      "## Weekly update\n\nFinished the **prototype** and `tokens`.\n\n- Review\n- Handoff",
    ),
  );
  return (
    <Panel title={label("Markdown 预览", "Markdown preview")}>
      <label className="grid gap-1">
        <span className="caption">{label("源码", "Source")}</span>
        <textarea
          className="field resize-y font-mono text-sm"
          rows={5}
          maxLength={2000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </label>
      <article
        aria-label={label("预览", "Preview")}
        className="max-h-56 overflow-auto rounded-xl bg-(--wash) p-4 wrap-anywhere [&_pre]:whitespace-pre-wrap [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_p]:my-1 [&_ul]:list-inside [&_ul]:list-disc [&_ol]:list-inside [&_ol]:list-decimal [&_code]:text-(--accent)"
      >
        <Markdown skipHtml disallowedElements={["img", "a"]} unwrapDisallowed>
          {text}
        </Markdown>
      </article>
    </Panel>
  );
}
