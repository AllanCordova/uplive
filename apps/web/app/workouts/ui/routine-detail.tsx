import { Button, Card, Flex, Tag, Typography } from "antd";
import { Link } from "react-router";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Exercise, LinkedHabitOption, Routine } from "../domain/workout";
import { routineTargetSummary } from "./routine-target-summary";

type RoutineDetailProps = {
  routine: Routine;
  exercises: Exercise[];
  habits?: LinkedHabitOption[];
  busy: boolean;
  hasActive: boolean;
  resumeSessionId: number | null;
  onStart: () => void;
  onContinue: () => void;
  onEdit: () => void;
};

export function RoutineDetail({
  routine,
  exercises,
  habits = [],
  busy,
  hasActive,
  resumeSessionId,
  onStart,
  onContinue,
  onEdit,
}: RoutineDetailProps) {
  const days = routine.repeats
    ? routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(" ") || "Any day"
    : "One-off";
  const library = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const linkedHabit = routine.habit_id
    ? habits.find((habit) => habit.id === routine.habit_id) ?? null
    : null;

  return (
    <Flex vertical gap={16}>
      <Card className="shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 items-center gap-3.5">
            {routine.cover_url ? (
              <img
                src={routine.cover_url}
                alt=""
                className="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-24 sm:w-24"
              />
            ) : null}
            <div className="min-w-0 flex-1">
              <Typography.Title level={3} className="!mb-1 truncate">
                {routine.name}
              </Typography.Title>
              <Flex align="center" gap={8} wrap>
                <Typography.Text type="secondary">{days}</Typography.Text>
                {linkedHabit ? <Tag color="blue">Linked habit: {linkedHabit.title}</Tag> : null}
              </Flex>
              {routine.notes ? (
                <Typography.Paragraph className="!mb-0 !mt-2">{routine.notes}</Typography.Paragraph>
              ) : null}
            </div>
          </div>
          <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">
            <Button onClick={onEdit}>Edit</Button>
            <Button
              type="primary"
              className="flex-1 sm:flex-none"
              disabled={busy || (!resumeSessionId && (hasActive || routine.exercises.length === 0))}
              onClick={resumeSessionId ? onContinue : onStart}
            >
              {resumeSessionId ? "Continue workout" : "Start workout"}
            </Button>
          </div>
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
                <Link to={`/workouts/exercises/${item.exercise_id}`}>
                  <Typography.Text strong className="!block truncate">
                    {item.exercise_name}
                  </Typography.Text>
                </Link>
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
