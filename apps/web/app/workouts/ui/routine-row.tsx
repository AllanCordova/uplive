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
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#fafafa] px-3 py-3">
      <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={onOpen}>
        {routine.cover_url ? (
          <img
            src={routine.cover_url}
            alt=""
            className="h-16 w-16 shrink-0 rounded-lg bg-white object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-white text-lg font-semibold text-black/45">
            {initial}
          </div>
        )}
        <span className="min-w-0">
          <Typography.Text strong>{routine.name}</Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
            {routine.exercises.map((item) => item.exercise_name).join(" · ") || "Empty"} · {days}
          </Typography.Paragraph>
        </span>
      </button>
      <Flex gap={8}>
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
