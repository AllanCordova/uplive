import { App, Flex, Spin, Typography } from "antd";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-routine-edit";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { habitServices } from "../habits/composition";
import { workoutServices } from "../workouts/composition";
import { RoutineBuilder } from "../workouts/ui/routine-builder";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.routine ? `upLive — Edit ${loaderData.routine.name}` : "upLive — Edit routine" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const [routine, exercises, habits] = await Promise.all([
      workoutServices.showRoutine(Number(params.routineId)),
      workoutServices.listExercises(false),
      habitServices.listHabits(false),
    ]);
    return {
      user,
      routine,
      exercises,
      habits: habits.map(({ id, title }) => ({ id, title })),
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4">
      <Spin size="large" tip="Loading routine…" />
    </main>
  );
}

export default function WorkoutRoutineEditRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const routinePath = `/workouts/routines/${loaderData.routine.id}`;

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to={routinePath} label="Back to routine" />
          <Typography.Title level={2} className="!mb-0">
            Edit routine
          </Typography.Title>
        </Flex>
        <RoutineBuilder
          title={loaderData.routine.name}
          exercises={loaderData.exercises}
          habits={loaderData.habits}
          routine={loaderData.routine}
          submitLabel="Save changes"
          onCreateCustomExercise={(activityKind) =>
            navigate(
              `/workouts/exercises/new?activityKind=${activityKind}&returnTo=${encodeURIComponent(
                `/workouts/routines/${loaderData.routine.id}/edit`,
              )}`,
            )
          }
          onOpenExercise={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
          onLeave={() => navigate(routinePath)}
          onSubmit={async (input, cover) => {
            await workoutServices.updateRoutine(loaderData.routine.id, input);
            if (cover) await workoutServices.uploadRoutineCover(loaderData.routine.id, cover);
            message.success("Routine updated");
            navigate(routinePath);
          }}
        />
      </main>
    </div>
  );
}
