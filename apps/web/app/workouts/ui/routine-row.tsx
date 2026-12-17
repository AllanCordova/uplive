import { Button, Flex, Popconfirm, Typography } from "antd";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Routine } from "../domain/workout";

type RoutineRowProps = {
  routine: Routine;
  busy: boolean;
  hasActive: boolean;
  onOpen: () => void;
  onStart: () => void;
  onDelete: () => void;
};

export function RoutineRow({
  routine,
  busy,
  hasActive,
  onOpen,
  onStart,
  onDelete,
}: RoutineRowProps) {
  const days = routine.repeats
    ? routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(" ") || "Any day"
    : "One-off";
  const initial = routine.name.trim().charAt(0).toUpperCase() || "W";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-3 transition-colors hover:border-[#8a6232]/30 hover:bg-[#f6efe2]/50">
      <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={onOpen}>
        {routine.cover_url ? (
          <img
            src={routine.cover_url}
            alt=""
            className="h-16 w-16 shrink-0 rounded-xl bg-white object-cover shadow-xs"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#f6efe2] text-lg font-bold text-[#8a6232]">
            {initial}
          </div>
        )}
        <span className="min-w-0">
          <Typography.Text strong className="!block truncate">{routine.name}</Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 line-clamp-2 !text-sm">
            {routine.exercises.map((item) => item.exercise_name).join(" · ") || "Empty"} · {days}
          </Typography.Paragraph>
        </span>
      </button>
      <Flex gap={8} className="w-full justify-end sm:w-auto">
        <Button onClick={onOpen}>View</Button>
        <Button
          type="primary"
          disabled={busy || hasActive || routine.exercises.length === 0}
          onClick={onStart}
        >
          Start
        </Button>
        <Popconfirm title="Delete routine?" onConfirm={onDelete}>
          <Button danger>Delete</Button>
        </Popconfirm>
      </Flex>
    </div>
  );
}
