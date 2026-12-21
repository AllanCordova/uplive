import { Button, Card, Flex, Popconfirm, Typography } from "antd";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Exercise, Routine } from "../../workouts/domain/workout";
import { routineTargetSummary } from "../../workouts/ui/routine-target-summary";

type TeacherRoutineDetailProps = {
  routine: Routine;
  exercises: Exercise[];
  busy: boolean;
  onDelete: () => Promise<void>;
};

export function TeacherRoutineDetail({ routine, exercises, busy, onDelete }: TeacherRoutineDetailProps) {
  const days = routine.repeats
    ? routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(" ") || "Any day"
    : "One-off";
  const library = new Map(exercises.map((exercise) => [exercise.id, exercise]));

  return (
    <Flex vertical gap={16}>
      <Card className="shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <Typography.Title level={3} className="!mb-1 truncate">
              {routine.name}
            </Typography.Title>
            <Typography.Text type="secondary">{days}</Typography.Text>
            {routine.notes ? (
              <Typography.Paragraph className="!mb-0 !mt-2">{routine.notes}</Typography.Paragraph>
            ) : null}
          </div>
          <Popconfirm
            title={`Delete ${routine.name}?`}
            description="This removes the workout from the student's account."
            okText="Delete"
            okButtonProps={{ danger: true }}
            onConfirm={() => onDelete()}
          >
            <Button danger loading={busy}>
              Delete workout
            </Button>
          </Popconfirm>
        </div>
      </Card>
      {routine.exercises.map((item) => {
        const exercise = library.get(item.exercise_id);
        return (
          <Card key={item.id} className="shadow-sm">
            <div className="flex items-center gap-3 sm:gap-4">
              {exercise?.gif_url ? (
                <img
                  src={exercise.gif_url}
                  alt=""
                  className="h-16 w-20 shrink-0 rounded-lg bg-[#fafafa] object-contain sm:h-24 sm:w-32"
                />
              ) : null}
              <div className="min-w-0 flex-1">
                <Typography.Text strong className="!block truncate">
                  {item.exercise_name}
                </Typography.Text>
                <Typography.Paragraph type="secondary" className="!mb-0 !mt-1 !text-sm">
                  {routineTargetSummary(item)}
                </Typography.Paragraph>
              </div>
            </div>
          </Card>
        );
      })}
    </Flex>
  );
}
