import { App, Card, Empty, Flex, Segmented } from "antd";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { WorkoutServices } from "../composition";
import type {
  ActivityKind,
  Exercise,
  LinkedHabitOption,
  RestDay,
  Routine,
  WorkoutSession,
} from "../domain/workout";
import { CompletedTodayCard } from "./completed-today-card";
import { RoutineBuilder } from "./routine-builder";
import { RoutineRow } from "./routine-row";
import { scheduledToday, todayIso } from "./routine-schedule";
import { WorkoutTodayBanner } from "./workout-today-banner";

type WorkoutHomeProps = {
  initialExercises: Exercise[];
  initialRoutines: Routine[];
  initialSessions: WorkoutSession[];
  initialRestDays: RestDay[];
  habits?: LinkedHabitOption[];
  services: WorkoutServices;
};

export function WorkoutHome({
  initialExercises,
  initialRoutines,
  initialSessions,
  initialRestDays,
  habits = [],
  services,
}: WorkoutHomeProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const weekday = new Date().getDay() as Weekday;
  const [exercises, setExercises] = useState(initialExercises);
  const [routines, setRoutines] = useState(initialRoutines);
  const [sessions, setSessions] = useState(initialSessions);
  const [restDays, setRestDays] = useState(initialRestDays);
  const [scope, setScope] = useState<"today" | "all">("today");
  const [busy, setBusy] = useState(false);
  const restToday = restDays.some((day) => day.occurred_on === todayIso());

  const active = sessions.find((session) => session.status === "in_progress") ?? null;
  const visibleRoutines = useMemo(() => {
    if (scope === "all") return routines;
    return routines.filter((routine) => scheduledToday(routine, weekday));
  }, [routines, scope, weekday]);

  const completedToday = sessions.filter(
    (session) => session.status === "completed" && session.occurred_on === todayIso(),
  );

  async function reload() {
    const [nextExercises, nextRoutines, nextSessions, nextRestDays] = await Promise.all([
      services.listExercises(false),
      services.listRoutines(false),
      services.listSessions(),
      services.listRestDays(),
    ]);
    setExercises(nextExercises);
    setRoutines(nextRoutines);
    setSessions(nextSessions);
    setRestDays(nextRestDays);
  }

  async function setRest(rest: boolean) {
    setBusy(true);
    try {
      setRestDays(await services.setRestDay(todayIso(), rest));
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateExercise(name: string, activityKind: ActivityKind) {
    const exercise = await services.createExercise({ name, activity_kind: activityKind });
    setExercises((current) => [...current, exercise].sort((a, b) => a.name.localeCompare(b.name)));
    return exercise;
  }

  async function handleStart(routineId: number) {
    setBusy(true);
    try {
      const session = await services.startSession({
        routine_id: routineId,
        occurred_on: todayIso(),
      });
      navigate(`/workouts/sessions/${session.id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleUndoCompleted(sessionId: number) {
    setBusy(true);
    try {
      await services.cancelSession(sessionId);
      await reload();
      message.success("Session undone");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Flex vertical gap={24}>
      <WorkoutTodayBanner
        active={active}
        restToday={restToday}
        hasCompletedToday={completedToday.length > 0}
        busy={busy}
        onContinue={(sessionId) => navigate(`/workouts/sessions/${sessionId}`)}
        onToggleRest={() => void setRest(!restToday)}
      />

      <div className="grid items-stretch gap-6 lg:grid-cols-2">
        <Card
          className="h-full shadow-sm"
          title="Routines"
          extra={
            <Segmented
              value={scope}
              onChange={(value) => setScope(value as "today" | "all")}
              options={[
                { label: "Today", value: "today" },
                { label: "All", value: "all" },
              ]}
            />
          }
        >
          {visibleRoutines.length === 0 ? (
            <Empty
              description={
                scope === "today"
                  ? `Nothing scheduled for ${WEEKDAY_LABELS[weekday]}.`
                  : "No routines yet."
              }
            />
          ) : (
            <Flex vertical gap={12}>
              {visibleRoutines.map((routine) => (
                <RoutineRow
                  key={routine.id}
                  routine={routine}
                  busy={busy}
                  hasActive={!!active || restToday}
                  onOpen={() => navigate(`/workouts/routines/${routine.id}`)}
                  onStart={() => handleStart(routine.id)}
                  onDelete={() => services.deleteRoutine(routine.id).then(reload)}
                />
              ))}
            </Flex>
          )}
        </Card>

        <CompletedTodayCard
          sessions={completedToday}
          busy={busy}
          onUndo={handleUndoCompleted}
        />
      </div>

      <Card title="New routine" className="shadow-sm">
        <RoutineBuilder
          exercises={exercises}
          habits={habits}
          onCreateExercise={handleCreateExercise}
          onOpenExercise={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
          onSubmit={async (input, cover) => {
            const routine = await services.createRoutine(input);
            if (cover) await services.uploadRoutineCover(routine.id, cover);
            await reload();
            message.success("Routine saved");
          }}
        />
      </Card>
    </Flex>
  );
}
