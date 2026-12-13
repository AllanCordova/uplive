import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Flex, Spin, Typography } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-exercises";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { workoutServices } from "../workouts/composition";
import type { Exercise } from "../workouts/domain/workout";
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
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [exercises, setExercises] = useState(loaderData.exercises);

  async function handleDelete(exercise: Exercise) {
    try {
      await workoutServices.deleteExercise(exercise.id);
      setExercises((current) => current.filter((item) => item.id !== exercise.id));
      message.success("Exercise deleted");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not delete exercise");
    }
  }

  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to="/workouts" label="Back to workouts" />
          <Flex align="start" justify="space-between" gap={16} wrap>
            <div>
              <Typography.Title level={2} className="!mb-1">
                Exercise library
              </Typography.Title>
              <Typography.Paragraph type="secondary" className="!mb-0">
                Search, filter by muscle group, and open a movement to see the demo.
              </Typography.Paragraph>
            </div>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate("/workouts/exercises/new?returnTo=/workouts/exercises")}
            >
              Create custom exercise
            </Button>
          </Flex>
        </Flex>
        <ExerciseLibrary
          exercises={exercises}
          onOpen={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
          onEdit={(exercise) =>
            navigate(`/workouts/exercises/${exercise.id}/edit?returnTo=/workouts/exercises`)
          }
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
