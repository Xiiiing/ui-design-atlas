import {
  autoUpdate,
  flip,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { Info } from "lucide-react";
import { useState } from "react";
import { label, Panel } from "./shared";

export default function QuotaTip() {
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "top",
    middleware: [offset(8), flip(), shift({ padding: 10 })],
    whileElementsMounted: autoUpdate,
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { move: false }),
    useFocus(context),
    useClick(context, { ignoreMouse: true }),
    useDismiss(context),
    useRole(context, { role: "tooltip" }),
  ]);
  return (
    <Panel
      title={label("共享存储", "Shared storage")}
      aside={
        <button
          ref={refs.setReference}
          {...getReferenceProps()}
          className="action"
          aria-label={label("查看用量说明", "About usage")}
        >
          <Info size={18} />
        </button>
      }
    >
      <div className="flex items-baseline gap-2 tabular-nums">
        <strong className="text-3xl">18 GB</strong>
        <span className="caption">/ 24 GB</span>
      </div>
      <div className="h-3 rounded-full bg-(--wash)">
        <div className="h-full w-3/4 rounded-full bg-(--accent)" />
      </div>
      {open && (
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          className="z-10 w-max max-w-[min(15rem,90vw)] rounded-lg bg-(--ink) px-3 py-2 text-sm text-(--surface) shadow-lg"
        >
          {label(
            "包含团队文件和历史版本。",
            "Includes team files and version history.",
          )}
        </div>
      )}
    </Panel>
  );
}
