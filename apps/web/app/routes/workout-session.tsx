import { App, Card, Flex, Spin, Typography } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-session";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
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
    <main className="mx-auto flex min-h-screen max-w-xl items-center justify-center px-4">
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
    <div className="min-h-screen bg-[linear-gradient(180deg,#f0f7fc_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-xl px-4 py-6">
        <Flex vertical gap={8} className="mb-6">
          <BackButton to="/workouts" label="Back to workouts" />
          <Typography.Title level={3} className="!mb-0">
            {session.name}
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            {session.occurred_on}
          </Typography.Paragraph>
        </Flex>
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
