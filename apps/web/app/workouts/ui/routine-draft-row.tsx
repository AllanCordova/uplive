import { DeleteOutlined, HolderOutlined } from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Typography } from "antd";
import type { ExerciseDraft } from "./routine-draft";
import { RoutineDraftFields } from "./routine-draft-fields";

type RoutineDraftRowProps = {
  draft: ExerciseDraft;
  onOpen: (exerciseId: number) => void;
  onChange: (draft: ExerciseDraft) => void;
  onRemove: () => void;
};

export function RoutineDraftRow({ draft, onOpen, onChange, onRemove }: RoutineDraftRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: draft.draftKey,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`px-0 py-1 ${isDragging ? "z-10 opacity-80" : ""}`}
    >
      <div className="mb-2 flex items-center gap-1">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${draft.name}`}
          className="inline-flex h-8 w-8 shrink-0 cursor-grab items-center justify-center border-0 bg-transparent text-black/35 touch-none active:cursor-grabbing"
        >
          <HolderOutlined />
        </button>
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onOpen(draft.exercise_id)}>
          <Typography.Text className="!block truncate">{draft.name}</Typography.Text>
        </button>
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          aria-label={`Remove ${draft.name}`}
          onClick={onRemove}
        />
      </div>
      <RoutineDraftFields draft={draft} onChange={onChange} />
    </div>
  );
}
