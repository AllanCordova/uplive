import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Typography } from "antd";
import { moveDraft, type ExerciseDraft } from "./routine-draft";
import { RoutineDraftRow } from "./routine-draft-row";

type RoutineDraftListProps = {
  drafts: ExerciseDraft[];
  showHeader?: boolean;
  onOpen: (exerciseId: number) => void;
  onChange: (drafts: ExerciseDraft[]) => void;
};

export function RoutineDraftList({ drafts, showHeader = false, onOpen, onChange }: RoutineDraftListProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onChange(moveDraft(drafts, String(active.id), String(over.id)));
  }

  return (
    <div className="flex flex-col gap-3">
      {showHeader ? (
        <Typography.Text type="secondary">
          In this routine{drafts.length ? ` · ${drafts.length}` : ""}
        </Typography.Text>
      ) : null}
      {drafts.length === 0 ? (
        <Typography.Text type="secondary" className="!text-sm">
          Nothing added yet. Select an activity on the left to add it here.
        </Typography.Text>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={drafts.map((draft) => draft.draftKey)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {drafts.map((draft) => (
                <RoutineDraftRow
                  key={draft.draftKey}
                  draft={draft}
                  onOpen={onOpen}
                  onChange={(next) => onChange(drafts.map((item) => (item.draftKey === next.draftKey ? next : item)))}
                  onRemove={() => onChange(drafts.filter((item) => item.draftKey !== draft.draftKey))}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
