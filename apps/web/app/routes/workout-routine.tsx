import { App, Spin } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-routine";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { PageHeader } from "../components/page-header";
import { habitServices } from "../habits/composition";
import { workoutServices } from "../workouts/composition";
import { inProgressSessionForRoutine } from "../workouts/domain/active-session";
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
    const [routine, exercises, sessions, habits] = await Promise.all([
      workoutServices.showRoutine(routineId),
      workoutServices.listExercises(false),
      workoutServices.listSessions("in_progress"),
      habitServices.listHabits(false),
    ]);
    return {
      user,
      routine,
      exercises,
      sessions,
      habits: habits.map(({ id, title }) => ({ id, title })),
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading routine…" />
    </main>
  );
}

export default function WorkoutRoutineRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { routine } = loaderData;
  const resume = inProgressSessionForRoutine(loaderData.sessions, routine.id);
  const hasActive = loaderData.sessions.some((session) => session.status === "in_progress");

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: "/workouts", label: "Back to workouts" }}
          title="Routine"
        />
        <RoutineDetail
          routine={routine}
          exercises={loaderData.exercises}
          habits={loaderData.habits}
          busy={busy}
          hasActive={hasActive}
          resumeSessionId={resume?.id ?? null}
          onEdit={() => navigate(`/workouts/routines/${routine.id}/edit`)}
          onContinue={() => {
            if (resume) navigate(`/workouts/sessions/${resume.id}`);
          }}
          onStart={async () => {
            if (resume) {
              navigate(`/workouts/sessions/${resume.id}`);
              return;
            }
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
        />
      </main>
    </div>
  );
}
