import { Button, Card, Flex, Tag, Typography } from "antd";
import { Link } from "react-router";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Exercise, LinkedHabitOption, NextLoad, Routine } from "../domain/workout";
import { RoutineNextLoad } from "./routine-next-load";
import { routineTargetSummary } from "./routine-target-summary";

type RoutineDetailProps = {
  routine: Routine;
  exercises: Exercise[];
  habits?: LinkedHabitOption[];
  nextLoads: NextLoad[];
  busy: boolean;
  hasActive: boolean;
  onStart: () => void;
  onEdit: () => void;
  onApplyNextLoad: (suggestions: NextLoad[]) => Promise<void>;
};

export function RoutineDetail({
  routine,
  exercises,
  habits = [],
  nextLoads,
  busy,
  hasActive,
  onStart,
  onEdit,
  onApplyNextLoad,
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
        <Flex align="center" justify="space-between" gap={12} wrap>
          {routine.cover_url ? (
            <img
              src={routine.cover_url}
              alt=""
              className="h-24 w-24 shrink-0 rounded-xl object-cover"
            />
          ) : null}
          <div className="min-w-0 flex-1">
            <Typography.Title level={3} className="!mb-1">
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
          <Flex gap={8} wrap>
            <Button onClick={onEdit}>Edit</Button>
            <Button
              type="primary"
              disabled={busy || hasActive || routine.exercises.length === 0}
              onClick={onStart}
            >
              Start workout
            </Button>
          </Flex>
        </Flex>
      </Card>
      <RoutineNextLoad
        key={routine.updated_at}
        routine={routine}
        suggestions={nextLoads}
        busy={busy}
        onApply={onApplyNextLoad}
      />
      {routine.exercises.map((item) => {
        const exercise = library.get(item.exercise_id);
        return (
          <Card key={item.id} className="shadow-sm">
            <Flex gap={16} wrap>
              {exercise?.gif_url ? (
                <img
                  src={exercise.gif_url}
                  alt=""
                  className="h-24 w-32 rounded-lg object-cover bg-[#fafafa]"
                />
              ) : null}
              <div>
                <Link to={`/workouts/exercises/${item.exercise_id}`}>
                  <Typography.Text strong>{item.exercise_name}</Typography.Text>
                </Link>
                <Typography.Paragraph type="secondary" className="!mb-0 !mt-1">
                  {routineTargetSummary(item)}
                </Typography.Paragraph>
              </div>
            </Flex>
          </Card>
        );
      })}
    </Flex>
  );
}
