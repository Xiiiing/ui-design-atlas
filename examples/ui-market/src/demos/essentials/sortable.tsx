import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useState } from "react";
import { label, Panel } from "./shared";

function Row({ name, position }: { name: string; position: number }) {
  const {
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    attributes,
    listeners,
    isDragging,
  } = useSortable({ id: name });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      data-moving={isDragging}
      className="relative flex items-center gap-3 rounded-xl border border-(--line) bg-(--surface) pr-3 data-[moving=true]:z-10 data-[moving=true]:border-(--accent) data-[moving=true]:shadow-lg"
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={label("移动", "Move") + " " + name}
        className="grid size-11 shrink-0 touch-none place-items-center rounded-lg text-(--subtle) hover:bg-(--wash) active:cursor-grabbing"
      >
        <GripVertical size={18} aria-hidden />
      </button>
      <span className="mr-auto font-medium">{name}</span>
      <span className="caption tabular-nums">0{position}</span>
    </li>
  );
}

export default function SortableAgenda() {
  const [items, setItems] = useState([
    label("开场", "Opening"),
    label("产品演示", "Product demo"),
    label("问答", "Q&A"),
    label("收尾", "Closing"),
  ]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  function finish({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id)
      setItems(
        arrayMove(
          items,
          items.indexOf(String(active.id)),
          items.indexOf(String(over.id)),
        ),
      );
  }
  const instructions = label(
    "拖动手柄，或按空格拾取、方向键移动、空格放下。",
    "Drag the handle, or use Space, arrow keys, then Space again.",
  );
  return (
    <Panel title={label("活动议程", "Event agenda")}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={finish}
        accessibility={{
          screenReaderInstructions: { draggable: instructions },
        }}
      >
        <SortableContext items={items} strategy={verticalListSortingStrategy}>
          <ol className="grid gap-2">
            {items.map((name, i) => (
              <Row key={name} name={name} position={i + 1} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <p className="caption">{instructions}</p>
    </Panel>
  );
}
