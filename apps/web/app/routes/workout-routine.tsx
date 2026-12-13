import { App, Flex, Spin, Typography } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-routine";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { habitServices } from "../habits/composition";
import { workoutServices } from "../workouts/composition";
import { todayIso } from "../workouts/ui/routine-schedule";
import { RoutineDetail } from "../workouts/ui/routine-detail";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.routine ? `upLive — ${loaderData.routine.name}` : "upLive — Routine" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const routineId = Number(params.routineId);
    const [routine, exercises, sessions, nextLoads, habits] = await Promise.all([
      workoutServices.showRoutine(routineId),
      workoutServices.listExercises(false),
      workoutServices.listSessions("in_progress"),
      workoutServices.showRoutineNextLoad(routineId),
      habitServices.listHabits(false),
    ]);
    return {
      user,
      routine,
      exercises,
      sessions,
      nextLoads,
      habits: habits.map(({ id, title }) => ({ id, title })),
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading routine…" />
    </main>
  );
}

export default function WorkoutRoutineRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [routine, setRoutine] = useState(loaderData.routine);
  const [nextLoads, setNextLoads] = useState(loaderData.nextLoads);
  const hasActive = loaderData.sessions.some((session) => session.status === "in_progress");

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f0f7fc_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to="/workouts" label="Back to workouts" />
          <Typography.Title level={2} className="!mb-0">
            Routine
          </Typography.Title>
        </Flex>
        <RoutineDetail
          routine={routine}
          exercises={loaderData.exercises}
          habits={loaderData.habits}
          nextLoads={nextLoads}
          busy={busy}
          hasActive={hasActive}
          onEdit={() => navigate(`/workouts/routines/${routine.id}/edit`)}
          onStart={async () => {
            setBusy(true);
            try {
              const session = await workoutServices.startSession({
                routine_id: routine.id,
                occurred_on: todayIso(),
              });
              navigate(`/workouts/sessions/${session.id}`);
            } catch (error) {
              message.error(error instanceof Error ? error.message : "Could not start");
            } finally {
              setBusy(false);
            }
          }}
          onApplyNextLoad={async (suggestions) => {
            setBusy(true);
            try {
              const byExercise = new Map(suggestions.map((item) => [item.exercise_id, item]));
              const updated = await workoutServices.updateRoutine(routine.id, {
                name: routine.name,
                notes: routine.notes ?? undefined,
                schedule_days: routine.schedule_days,
                repeats: routine.repeats,
                habit_id: routine.habit_id,
                exercises: routine.exercises.map((item) => {
                  const suggestion = byExercise.get(item.exercise_id);
                  return {
                    exercise_id: item.exercise_id,
                    target_sets: item.target_sets,
                    target_reps: suggestion?.suggested_reps ?? item.target_reps,
                    target_weight: suggestion?.suggested_weight ?? item.target_weight,
                    target_duration_seconds:
                      suggestion?.suggested_duration_seconds ?? item.target_duration_seconds,
                    target_intensity: suggestion?.suggested_intensity ?? item.target_intensity,
                  };
                }),
              });
              setRoutine(updated);
              setNextLoads(await workoutServices.showRoutineNextLoad(updated.id));
              message.success("Next load applied");
            } catch (error) {
              message.error(error instanceof Error ? error.message : "Could not apply next load");
            } finally {
              setBusy(false);
            }
          }}
        />
      </main>
    </div>
  );
}
