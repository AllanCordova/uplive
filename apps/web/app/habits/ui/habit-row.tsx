import {
  CalendarOutlined,
  DeleteOutlined,
  EditOutlined,
  FireOutlined,
  MinusOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { Button, Checkbox, Modal, Popconfirm, Typography } from "antd";
import { useRef, useState } from "react";
import { TASK_COLOR_SURFACE } from "../../tasks/domain/task-colors";
import type { Habit, HabitInput } from "../domain/habit";
import { habitProgressLabel } from "../domain/water-amount";
import { WEEKDAY_LABELS, type Weekday } from "../domain/habit";
import { HabitForm } from "./habit-form";

type HabitRowProps = {
  habit: Habit;
  todayIso: string;
  scheduledToday: boolean;
  onUpdate: (id: number, input: HabitInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onCheckIn: (habitId: number, count: number) => Promise<void>;
  onOpenStats: (habit: Habit) => void;
};

export function HabitRow({
  habit,
  scheduledToday,
  onUpdate,
  onDelete,
  onCheckIn,
  onOpenStats,
}: HabitRowProps) {
  const [editing, setEditing] = useState(false);
  const leaveHabit = useRef<(leave: () => void) => void>((leave) => leave());
  const [busy, setBusy] = useState(false);
  const done = habit.today_count >= habit.target_per_day;
  const surface = TASK_COLOR_SURFACE[habit.color] ?? TASK_COLOR_SURFACE.none;

  async function setCount(count: number) {
    setBusy(true);
    try {
      await onCheckIn(habit.id, Math.max(0, Math.min(habit.target_per_day, count)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      style={{ backgroundColor: surface }}
      className={`rounded-2xl border border-black/5 shadow-sm ${done ? "opacity-70" : ""}`}
    >
      <div className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-3 py-3">
        <div className="col-start-1 row-start-1 flex h-7 items-center">
          <Checkbox
            className="task-complete-checkbox"
            checked={done}
            disabled={busy || !scheduledToday}
            aria-label={`Complete ${habit.title}`}
            onChange={(event) => setCount(event.target.checked ? habit.target_per_day : 0)}
          />
        </div>

        <div className="col-start-2 row-start-1 min-w-0">
          <Typography.Text strong delete={done} className="!block truncate !text-[15px] !leading-7">
            {habit.title}
          </Typography.Text>
        </div>

        <div className="col-start-3 row-start-1 flex h-7 items-center gap-0.5">
          <Button
            type="text"
            size="small"
            icon={<CalendarOutlined />}
            aria-label={`Stats for ${habit.title}`}
            disabled={busy}
            onClick={() => onOpenStats(habit)}
          />
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            aria-label={`Edit ${habit.title}`}
            disabled={busy}
            onClick={() => setEditing(true)}
          />
          <Popconfirm
            title="Delete this habit?"
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={async () => {
              setBusy(true);
              try {
                await onDelete(habit.id);
              } finally {
                setBusy(false);
              }
            }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              aria-label={`Delete ${habit.title}`}
            />
          </Popconfirm>
        </div>

        {habit.description ? (
          <Typography.Paragraph type="secondary" className="col-start-2 row-start-2 !mb-0 !text-sm" ellipsis={{ rows: 2 }}>
            {habit.description}
          </Typography.Paragraph>
        ) : null}

        <div
          className={`col-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-black/55 ${
            habit.description ? "row-start-3" : "row-start-2"
          }`}
        >
          <span className="inline-flex items-center gap-1">
            <FireOutlined className="text-[#fa903e]" /> {habit.current_streak} day streak
          </span>
          <span>
            {(habit.schedule_days as Weekday[]).map((day) => WEEKDAY_LABELS[day]).join(" · ")}
          </span>
          {!scheduledToday ? <span>Not due today</span> : null}
        </div>

        {scheduledToday && habit.target_per_day > 1 ? (
          <div className="col-start-2 flex items-center gap-2 text-sm">
            <Button size="small" icon={<MinusOutlined />} disabled={busy || habit.today_count <= 0} onClick={() => setCount(habit.today_count - 1)} />
            <span className="tabular-nums">
              {habitProgressLabel(habit)}
            </span>
            <Button size="small" icon={<PlusOutlined />} disabled={busy || done} onClick={() => setCount(habit.today_count + 1)} />
          </div>
        ) : null}
      </div>

      <Modal title="Edit habit" open={editing} onCancel={() => leaveHabit.current(() => setEditing(false))} footer={null} destroyOnHidden centered>
        <HabitForm
          initial={{
            title: habit.title,
            description: habit.description ?? undefined,
            color: habit.color,
            category: habit.category,
            schedule_days: habit.schedule_days as Weekday[],
            target_per_day: habit.target_per_day,
            archived: habit.archived,
          }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onBindLeave={(requestLeave) => {
            leaveHabit.current = requestLeave;
          }}
          onSubmit={async (input) => {
            await onUpdate(habit.id, input);
            setEditing(false);
          }}
        />
      </Modal>
    </div>
  );
}
