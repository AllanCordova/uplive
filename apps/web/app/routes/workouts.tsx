import { Button, Flex, Spin, Typography } from "antd";
import { BookOpen } from "lucide-react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workouts";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { habitServices } from "../habits/composition";
import { workoutServices } from "../workouts/composition";
import { todayIso } from "../workouts/ui/routine-schedule";
import { WorkoutHome } from "../workouts/ui/workout-home";

export function meta() {
  return [
    { title: "upLive — Workouts" },
    { name: "description", content: "Log routines and training sessions." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const [exercises, routines, sessions, restDays, habits, exerciseBurn] = await Promise.all([
      workoutServices.listExercises(false),
      workoutServices.listRoutines(false),
      workoutServices.listSessions(),
      workoutServices.listRestDays(),
      habitServices.listHabits(false),
      workoutServices.todayExerciseBurn(todayIso()),
    ]);
    return {
      user,
      exercises,
      routines,
      sessions,
      restDays,
      exerciseBurn,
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
      <Spin size="large" tip="Loading workouts…" />
    </main>
  );
}

export default function WorkoutsRoute({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:py-10">
        <Flex align="start" justify="space-between" gap={24} className="mb-5 md:mb-8">
          <Flex vertical gap={8} className="min-w-0 flex-1">
            <Typography.Title level={2} className="!mb-0">
              Workouts
            </Typography.Title>
            <Typography.Paragraph type="secondary" className="!mb-0">
              Build routines and log sessions for strength, cardio, and sport.
            </Typography.Paragraph>
          </Flex>
          <Flex gap={8} className="mt-1">
            <Button size="large" onClick={() => navigate("/workouts/history")}>History</Button>
            <Button
              size="large"
              icon={<BookOpen size={18} />}
              aria-label="Exercise library"
              onClick={() => navigate("/workouts/exercises")}
            />
          </Flex>
        </Flex>
        <WorkoutHome
          initialExercises={loaderData.exercises}
          initialRoutines={loaderData.routines}
          initialSessions={loaderData.sessions}
          initialRestDays={loaderData.restDays}
          habits={loaderData.habits}
          initialBurn={loaderData.exerciseBurn}
          services={workoutServices}
        />
      </main>
    </div>
  );
}
