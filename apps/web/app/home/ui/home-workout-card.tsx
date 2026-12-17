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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
          <Flex align="center" gap={16} className="min-w-0">
            <HomeRoutineCover name={activeSession.name} coverUrl={coverFor(activeSession, routines)} />
            <div className="min-w-0">
              <Typography.Text strong>{activeSession.name}</Typography.Text>
              <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
                In progress · {activeSession.exercises.length} exercises
              </Typography.Paragraph>
            </div>
          </Flex>
          <Link to={`/workouts/sessions/${activeSession.id}`}>
            <Button type="primary">Continue</Button>
          </Link>
        </div>
      ) : null}

      {restMarked && !activeSession ? (
        <div className="rounded-2xl bg-white px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
          <Typography.Text strong>Rest day</Typography.Text>
          <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
            Today is marked as rest. Planned routines stay on the week.
          </Typography.Paragraph>
        </div>
      ) : null}

      {routinesToday.length === 0 && !activeSession && !restMarked ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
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
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]"
            >
              <Flex align="center" gap={16} className="min-w-0">
                <HomeRoutineCover name={routine.name} coverUrl={routine.cover_url} />
                <div className="min-w-0">
                  <Typography.Text strong className="!block truncate">{routine.name}</Typography.Text>
                  <Typography.Paragraph type="secondary" className="!mb-0 line-clamp-2 !text-sm">
                    {routine.exercises.map((item) => item.exercise_name).join(" · ")}
                  </Typography.Paragraph>
                </div>
              </Flex>
              <Flex gap={8} wrap>
                <Link to={`/workouts/routines/${routine.id}`}>
                  <Button>Open</Button>
                </Link>
                <Button
                  type="primary"
                  disabled={busy || restMarked || !!activeSession || done || routine.exercises.length === 0}
                  onClick={() => onStart(routine.id)}
                >
                  {done ? "Done" : "Start"}
                </Button>
              </Flex>
            </div>
          );
        })
      )}
    </Flex>
  );
}
