import { HistoryOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Spin } from "antd";
import { BookOpen } from "lucide-react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/workouts";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { ActionMenu, type ActionMenuItem } from "../components/action-menu";
import { PageHeader } from "../components/page-header";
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
    const [routines, sessions, restDays, exerciseBurn] = await Promise.all([
      workoutServices.listRoutines(false),
      workoutServices.listSessions(),
      workoutServices.listRestDays(),
      workoutServices.todayExerciseBurn(todayIso()),
    ]);
    return {
      user,
      routines,
      sessions,
      restDays,
      exerciseBurn,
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

  const overflowItems: ActionMenuItem[] = [
    {
      key: "history",
      label: "Session history",
      icon: <HistoryOutlined />,
      onClick: () => navigate("/workouts/history"),
    },
    {
      key: "exercises",
      label: "Exercise library",
      icon: <BookOpen size={15} />,
      onClick: () => navigate("/workouts/exercises"),
    },
  ];

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:py-10">
        <PageHeader
          title="Workouts"
          subtitle="Build routines and log sessions for strength, cardio, and sport."
          actions={
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <Button onClick={() => navigate("/workouts/history")}>History</Button>
                <Button
                  icon={<BookOpen size={17} />}
                  aria-label="Exercise library"
                  onClick={() => navigate("/workouts/exercises")}
                />
              </div>
              <div className="sm:hidden">
                <ActionMenu ariaLabel="Workout options" items={overflowItems} />
              </div>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                aria-label="New routine"
                onClick={() => navigate("/workouts/routines/new")}
              >
                <span className="hidden sm:inline">New routine</span>
                <span className="sm:hidden">New</span>
              </Button>
            </>
          }
        />
        <WorkoutHome
          initialRoutines={loaderData.routines}
          initialSessions={loaderData.sessions}
          initialRestDays={loaderData.restDays}
          initialBurn={loaderData.exerciseBurn}
          services={workoutServices}
        />
      </main>
    </div>
  );
}
