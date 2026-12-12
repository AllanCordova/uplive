import { Button, Flex, Typography } from "antd";
import { Link } from "react-router";
import type { Routine, WorkoutSession } from "../../workouts/domain/workout";

type HomeWorkoutCardProps = {
  routinesToday: Routine[];
  activeSession: WorkoutSession | null;
  completedToday: WorkoutSession[];
};

export function HomeWorkoutCard({
  routinesToday,
  activeSession,
  completedToday,
}: HomeWorkoutCardProps) {
  return (
    <Flex vertical gap={12}>
      <Typography.Text strong>Today&apos;s workout</Typography.Text>
      {activeSession ? (
        <div className="rounded-2xl bg-white px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
          <Flex align="center" justify="space-between" gap={12} wrap>
            <div>
              <Typography.Text strong>{activeSession.name}</Typography.Text>
              <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
                In progress · {activeSession.exercises.length} exercises
              </Typography.Paragraph>
            </div>
            <Link to={`/workouts/sessions/${activeSession.id}`}>
              <Button type="primary">Continue</Button>
            </Link>
          </Flex>
        </div>
      ) : null}

      {routinesToday.length === 0 && !activeSession ? (
        <Link
          to="/workouts"
          className="rounded-2xl bg-white px-5 py-4 no-underline shadow-[0_1px_0_rgba(0,0,0,0.04)]"
        >
          <Typography.Text type="secondary">No workout scheduled today.</Typography.Text>
        </Link>
      ) : (
        routinesToday.map((routine) => {
          const done = completedToday.some((session) => session.routine_id === routine.id);
          return (
            <Link
              key={routine.id}
              to={`/workouts/routines/${routine.id}`}
              className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 no-underline shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-colors hover:bg-[#f0f7fc]"
            >
              <div>
                <Typography.Text strong className="!text-[rgba(0,0,0,0.88)]">
                  {routine.name}
                </Typography.Text>
                <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
                  {routine.exercises.map((item) => item.exercise_name).join(" · ")}
                </Typography.Paragraph>
              </div>
              <Typography.Text type="secondary">{done ? "Done" : "Open"}</Typography.Text>
            </Link>
          );
        })
      )}
    </Flex>
  );
}
