import { App, Flex, Spin, Typography } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-exercise";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { workoutServices } from "../workouts/composition";
import { ExerciseDetail } from "../workouts/ui/exercise-detail";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    { title: loaderData?.exercise ? `upLive — ${loaderData.exercise.name}` : "upLive — Exercise" },
  ];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const exercise = await workoutServices.showExercise(Number(params.exerciseId));
    return { user, exercise };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts/exercises");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading exercise…" />
    </main>
  );
}

export default function WorkoutExerciseRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { exercise } = loaderData;

  async function handleDelete() {
    setBusy(true);
    try {
      await workoutServices.deleteExercise(exercise.id);
      message.success("Exercise deleted");
      navigate("/workouts/exercises");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not delete exercise");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton fallbackTo="/workouts/exercises" label="Back" />
          <Typography.Title level={2} className="!mb-0">
            Exercise
          </Typography.Title>
        </Flex>
        <ExerciseDetail
          exercise={exercise}
          busy={busy}
          onEdit={() => navigate(`/workouts/exercises/${exercise.id}/edit`)}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
