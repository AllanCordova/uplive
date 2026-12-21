import { App, Card, Spin } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-session";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { PageHeader } from "../components/page-header";
import { workoutServices } from "../workouts/composition";
import { SessionLogger } from "../workouts/ui/session-logger";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.session ? `upLive — ${loaderData.session.name}` : "upLive — Workout" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const [session, exercises] = await Promise.all([
      workoutServices.showSession(Number(params.sessionId)),
      workoutServices.listExercises(false),
    ]);
    return { user, session, exercises };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl items-center justify-center px-4">
      <Spin size="large" tip="Loading workout…" />
    </main>
  );
}

export default function WorkoutSessionRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [session, setSession] = useState(loaderData.session);
  const [busy, setBusy] = useState(false);

  async function withBusy(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-xl px-4 py-5 md:py-8">
        <PageHeader
          back={{ to: "/workouts", label: "Back to workouts" }}
          title={session.name}
          subtitle={session.occurred_on}
          level={3}
        />
        <Card className="shadow-sm">
          <SessionLogger
            session={session}
            exercises={loaderData.exercises}
            busy={busy}
            onOpenExercise={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
            onUpdateSet={async (setId, input) => {
              const updated = await workoutServices.updateSet(session.id, setId, input);
              setSession(updated);
              return updated;
            }}
            onComplete={async () => {
              await withBusy(async () => {
                await workoutServices.completeSession(session.id, true);
                message.success("Workout finished");
                navigate("/workouts");
              });
            }}
            onCancel={async () => {
              await withBusy(async () => {
                await workoutServices.cancelSession(session.id);
                navigate("/workouts");
              });
            }}
          />
        </Card>
      </main>
    </div>
  );
}
