import { Flex, Spin, Typography } from "antd";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-exercises";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { workoutServices } from "../workouts/composition";
import { ExerciseLibrary } from "../workouts/ui/exercise-library";

export function meta() {
  return [{ title: "upLive — Exercise library" }];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const exercises = await workoutServices.listExercises(false);
    return { user, exercises };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
      <Spin size="large" tip="Loading exercises…" />
    </main>
  );
}

export default function WorkoutExercisesRoute({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f0f7fc_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to="/workouts" label="Back to workouts" />
          <Typography.Title level={2} className="!mb-0">
            Exercise library
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Search, filter by muscle group, and open a movement to see the demo.
          </Typography.Paragraph>
        </Flex>
        <ExerciseLibrary
          exercises={loaderData.exercises}
          onOpen={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
        />
      </main>
    </div>
  );
}
