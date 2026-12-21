import { Button, Empty, Flex, Popconfirm, Typography } from "antd";
import { Link } from "react-router";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Routine } from "../../workouts/domain/workout";

type TeacherRoutineListProps = {
  userId: number;
  routines: Routine[];
  deletingId?: number;
  onDelete: (routine: Routine) => Promise<void>;
};

function scheduleLabel(routine: Routine) {
  if (!routine.repeats) return "One-off";
  return routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(" ") || "Any day";
}

export function TeacherRoutineList({ userId, routines, deletingId, onDelete }: TeacherRoutineListProps) {
  if (routines.length === 0) {
    return <Empty description="No workouts registered for this person." />;
  }

  return (
    <Flex vertical gap={12}>
      {routines.map((routine) => (
        <div
          key={routine.id}
          className="flex flex-col gap-3 rounded-2xl border border-[#8a6232]/20 bg-[#f7f3ea] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <Typography.Text strong className="!block truncate">
              {routine.name}
            </Typography.Text>
            <Typography.Text type="secondary">
              {scheduleLabel(routine)} · {routine.exercises.length} {routine.exercises.length === 1 ? "exercise" : "exercises"}
            </Typography.Text>
          </div>
          <Flex gap={8} wrap>
            <Link to={`/teacher/users/${userId}/routines/${routine.id}`}>
              <Button>View</Button>
            </Link>
            <Popconfirm
              title={`Delete ${routine.name}?`}
              description="This removes the workout from the student's account."
              okText="Delete"
              okButtonProps={{ danger: true }}
              onConfirm={() => onDelete(routine)}
            >
              <Button danger loading={deletingId === routine.id}>
                Delete
              </Button>
            </Popconfirm>
          </Flex>
        </div>
      ))}
    </Flex>
  );
}
