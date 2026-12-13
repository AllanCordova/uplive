import { DeleteOutlined } from "@ant-design/icons";
import { Button, Typography } from "antd";
import { useEffect, useRef } from "react";
import type { ExerciseDraft } from "./routine-draft";
import { routineTargetSummary } from "./routine-target-summary";

type RoutineDraftListProps = {
  drafts: ExerciseDraft[];
  showHeader?: boolean;
  onOpen: (exerciseId: number) => void;
  onRemove: (index: number) => void;
};

export function RoutineDraftList({
  drafts,
  showHeader = false,
  onOpen,
  onRemove,
}: RoutineDraftListProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [drafts.length]);

  return (
    <div className="flex flex-col gap-2 overflow-y-auto lg:max-h-[38rem]">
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
        drafts.map((draft, index) => (
          <div
            key={`${draft.exercise_id}-${index}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2"
          >
            <button type="button" className="min-w-0 text-left" onClick={() => onOpen(draft.exercise_id)}>
              <Typography.Text className="!block truncate">{draft.name}</Typography.Text>
              <Typography.Text type="secondary" className="!text-xs">
                {routineTargetSummary(draft)}
              </Typography.Text>
            </button>
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Remove ${draft.name}`}
              onClick={() => onRemove(index)}
            />
          </div>
        ))
      )}
      <div ref={endRef} />
    </div>
  );
}
