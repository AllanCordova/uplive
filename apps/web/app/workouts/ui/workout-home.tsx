import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Card, Empty, Flex, Segmented } from "antd";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { WorkoutServices } from "../composition";
import type { ExerciseBurn } from "../domain/exercise-burn";
import type { RestDay, Routine, WorkoutSession } from "../domain/workout";
import { CompletedTodayCard } from "./completed-today-card";
import { RoutineRow } from "./routine-row";
import { scheduledToday, todayIso } from "./routine-schedule";
import { WorkoutBurnCard } from "./workout-burn-card";
import { WorkoutTodayBanner } from "./workout-today-banner";

type WorkoutHomeProps = {
  initialRoutines: Routine[];
  initialSessions: WorkoutSession[];
  initialRestDays: RestDay[];
  initialBurn: ExerciseBurn;
  services: WorkoutServices;
};

export function WorkoutHome({
  initialRoutines,
  initialSessions,
  initialRestDays,
  initialBurn,
  services,
}: WorkoutHomeProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const weekday = new Date().getDay() as Weekday;
  const [routines, setRoutines] = useState(initialRoutines);
  const [sessions, setSessions] = useState(initialSessions);
  const [restDays, setRestDays] = useState(initialRestDays);
  const [burn, setBurn] = useState(initialBurn);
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
    const [nextRoutines, nextSessions, nextRestDays, nextBurn] = await Promise.all([
      services.listRoutines(false),
      services.listSessions(),
      services.listRestDays(),
      services.todayExerciseBurn(todayIso()),
    ]);
    setRoutines(nextRoutines);
    setSessions(nextSessions);
    setRestDays(nextRestDays);
    setBurn(nextBurn);
  }

  async function setRest(rest: boolean) {
    setBusy(true);
    try {
      setRestDays(await services.setRestDay(todayIso(), rest));
    } finally {
      setBusy(false);
    }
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
    <Flex vertical gap={20}>
      <WorkoutBurnCard burn={burn} />
      <WorkoutTodayBanner
        active={active}
        restToday={restToday}
        hasCompletedToday={completedToday.length > 0}
        busy={busy}
        onContinue={(sessionId) => navigate(`/workouts/sessions/${sessionId}`)}
        onToggleRest={() => void setRest(!restToday)}
      />

      <div className="grid items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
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
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate("/workouts/routines/new")}
              >
                New routine
              </Button>
            </Empty>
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
    </Flex>
  );
}
