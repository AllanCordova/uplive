import { Button, Flex, Typography } from "antd";
import { Link } from "react-router";
import type { Routine, WorkoutSession } from "../../workouts/domain/workout";
import { HomeRoutineCover } from "./home-routine-cover";

type HomeWorkoutCardProps = {
  routines: Routine[];
  routinesToday: Routine[];
  activeSession: WorkoutSession | null;
  completedToday: WorkoutSession[];
  restMarked: boolean;
  busy: boolean;
  onStart: (routineId: number) => void;
  onMarkRest: () => void;
  onClearRest: () => void;
};

function coverFor(session: WorkoutSession, routines: Routine[]) {
  return routines.find((routine) => routine.id === session.routine_id)?.cover_url ?? null;
}

export function HomeWorkoutCard({
  routines,
  routinesToday,
  activeSession,
  completedToday,
  restMarked,
  busy,
  onStart,
  onMarkRest,
  onClearRest,
}: HomeWorkoutCardProps) {
  const canMarkRest = !activeSession && completedToday.length === 0;

  return (
    <Flex vertical gap={12}>
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Typography.Text strong>Today&apos;s workout</Typography.Text>
        {canMarkRest ? (
          restMarked ? (
            <Button onClick={onClearRest} disabled={busy}>
              Undo rest
            </Button>
          ) : (
            <Button onClick={onMarkRest} disabled={busy}>
              Mark rest
            </Button>
          )
        ) : null}
      </Flex>

      {activeSession ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_1px_0_rgba(0,0,0,0.04)] sm:gap-4 sm:px-5 sm:py-4">
          <Flex align="center" gap={12} className="min-w-0 flex-1 sm:gap-4">
            <HomeRoutineCover name={activeSession.name} coverUrl={coverFor(activeSession, routines)} />
            <div className="min-w-0 flex-1">
              <Typography.Text strong className="!block truncate">{activeSession.name}</Typography.Text>
              <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
                In progress · {activeSession.exercises.length} exercises
              </Typography.Paragraph>
            </div>
          </Flex>
          <Link to={`/workouts/sessions/${activeSession.id}`} className="w-full sm:w-auto">
            <Button type="primary" block className="sm:!w-auto">Continue</Button>
          </Link>
        </div>
      ) : null}

      {restMarked && !activeSession ? (
        <div className="rounded-2xl bg-white px-4 py-3.5 shadow-[0_1px_0_rgba(0,0,0,0.04)] sm:px-5 sm:py-4">
          <Typography.Text strong>Rest day</Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
            Today is marked as rest. Planned routines stay on the week.
          </Typography.Paragraph>
        </div>
      ) : null}

      {routinesToday.length === 0 && !activeSession && !restMarked ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_1px_0_rgba(0,0,0,0.04)] sm:px-5 sm:py-4">
          <Typography.Text type="secondary">No workout scheduled today.</Typography.Text>
          <Link to="/workouts">
            <Button>Open workouts</Button>
          </Link>
        </div>
      ) : (
        routinesToday.map((routine) => {
          const done = completedToday.some((session) => session.routine_id === routine.id);
          return (
            <div
              key={routine.id}
              className="flex flex-col gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-[0_1px_0_rgba(0,0,0,0.04)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4"
            >
              <Flex align="center" gap={12} className="min-w-0 flex-1 sm:gap-4">
                <HomeRoutineCover name={routine.name} coverUrl={routine.cover_url} />
                <div className="min-w-0 flex-1">
                  <Typography.Text strong className="!block truncate">{routine.name}</Typography.Text>
                  <Typography.Paragraph type="secondary" className="!mb-0 line-clamp-2 !text-sm">
                    {routine.exercises.map((item) => item.exercise_name).join(" · ")}
                  </Typography.Paragraph>
                </div>
              </Flex>
              <div className="flex w-full shrink-0 gap-2 sm:w-auto">
                <Link to={`/workouts/routines/${routine.id}`} className="flex-1 sm:flex-none">
                  <Button block className="sm:!w-auto">Open</Button>
                </Link>
                <Button
                  type="primary"
                  className="flex-1 sm:flex-none"
                  disabled={busy || restMarked || !!activeSession || done || routine.exercises.length === 0}
                  onClick={() => onStart(routine.id)}
                >
                  {done ? "Done" : "Start"}
                </Button>
              </div>
            </div>
          );
        })
      )}
    </Flex>
  );
}
