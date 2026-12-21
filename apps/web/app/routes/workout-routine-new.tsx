import { App, Spin } from "antd";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workout-routine-new";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { PageHeader } from "../components/page-header";
import { habitServices } from "../habits/composition";
import { workoutServices } from "../workouts/composition";
import { RoutineBuilder } from "../workouts/ui/routine-builder";

export function meta() {
  return [{ title: "upLive — New routine" }];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const [exercises, habits] = await Promise.all([
      workoutServices.listExercises(false),
      habitServices.listHabits(false),
    ]);
    return {
      user,
      exercises,
      habits: habits.map(({ id, title }) => ({ id, title })),
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4">
      <Spin size="large" tip="Loading routine builder…" />
    </main>
  );
}

export default function WorkoutRoutineNewRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: "/workouts", label: "Back to workouts" }}
          title="New routine"
          subtitle="Name your routine, pick days, then add exercises."
        />
        <RoutineBuilder
          title="Routine setup"
          exercises={loaderData.exercises}
          habits={loaderData.habits}
          onCreateCustomExercise={(activityKind) =>
            navigate(
              `/workouts/exercises/new?activityKind=${activityKind}&returnTo=${encodeURIComponent(
                "/workouts/routines/new",
              )}`,
            )
          }
          onOpenExercise={(exerciseId) => navigate(`/workouts/exercises/${exerciseId}`)}
          onLeave={() => navigate("/workouts")}
          onSubmit={async (input, cover) => {
            const routine = await workoutServices.createRoutine(input);
            if (cover) await workoutServices.uploadRoutineCover(routine.id, cover);
            message.success("Routine saved");
            navigate(`/workouts/routines/${routine.id}`);
          }}
        />
      </main>
    </div>
  );
}
