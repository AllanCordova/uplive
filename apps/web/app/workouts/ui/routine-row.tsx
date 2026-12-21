import { DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import { Button, Popconfirm, Typography } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Routine } from "../domain/workout";

type RoutineRowProps = {
  routine: Routine;
  busy: boolean;
  resumeSessionId: number | null;
  startBlocked: boolean;
  onOpen: () => void;
  onStart: () => void;
  onContinue: () => void;
  onDelete: () => void;
};

export function RoutineRow({
  routine,
  busy,
  resumeSessionId,
  startBlocked,
  onOpen,
  onStart,
  onContinue,
  onDelete,
}: RoutineRowProps) {
  const days = routine.repeats
    ? routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(" ") || "Any day"
    : "One-off";
  const initial = routine.name.trim().charAt(0).toUpperCase() || "W";

  const mobileItems: ActionMenuItem[] = [
    {
      key: "view",
      label: "View routine",
      icon: <EyeOutlined />,
      onClick: onOpen,
    },
    {
      key: "delete",
      label: "Delete routine",
      icon: <DeleteOutlined />,
      danger: true,
      confirm: {
        title: "Delete routine?",
        okText: "Delete",
      },
      onClick: onDelete,
    },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-3 transition-colors hover:border-[#8a6232]/30 hover:bg-[#f6efe2]/50 sm:flex-row sm:items-center sm:justify-between">
      <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={onOpen}>
        {routine.cover_url ? (
          <img
            src={routine.cover_url}
            alt=""
            className="h-14 w-14 shrink-0 rounded-xl bg-white object-cover shadow-xs sm:h-16 sm:w-16"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f6efe2] text-lg font-bold text-[#8a6232] sm:h-16 sm:w-16">
            {initial}
          </div>
        )}
        <span className="min-w-0 flex-1">
          <Typography.Text strong className="!block truncate">
            {routine.name}
          </Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 line-clamp-2 !text-sm">
            {routine.exercises.map((item) => item.exercise_name).join(" · ") || "Empty"} · {days}
          </Typography.Paragraph>
        </span>
      </button>

      <div className="flex w-full shrink-0 items-center justify-end gap-2 sm:w-auto">
        <Button className="hidden sm:inline-flex" onClick={onOpen}>
          View
        </Button>
        <Button
          type="primary"
          className="flex-1 sm:flex-none"
          disabled={busy || (!resumeSessionId && (startBlocked || routine.exercises.length === 0))}
          onClick={resumeSessionId ? onContinue : onStart}
        >
          {resumeSessionId ? "Continue" : "Start"}
        </Button>
        <Popconfirm title="Delete routine?" onConfirm={onDelete}>
          <Button danger className="hidden sm:inline-flex">
            Delete
          </Button>
        </Popconfirm>
        <div className="sm:hidden">
          <ActionMenu ariaLabel={`Actions for ${routine.name}`} items={mobileItems} />
        </div>
      </div>
    </div>
  );
}
