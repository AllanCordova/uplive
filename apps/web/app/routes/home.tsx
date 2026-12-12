import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import type { Weekday } from "../habits/domain/habit";
import { habitServices } from "../habits/composition";
import { HomeDashboard } from "../home/ui/home-dashboard";
import { taskServices } from "../tasks/composition";
import { workoutServices } from "../workouts/composition";
import { scheduledToday, todayIso } from "../workouts/ui/routine-schedule";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "upLive — Home" },
    { name: "description", content: "Your day at a glance — schedule, habits, and today’s workout." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const weekday = new Date().getDay() as Weekday;
    const [tasksDueToday, pendingTasks, habits, routines, sessions] = await Promise.all([
      taskServices.listTasks({ status: "pending", due: "today" }),
      taskServices.listTasks({ status: "pending" }),
      habitServices.listHabits(false),
      workoutServices.listRoutines(false),
      workoutServices.listSessions(),
    ]);
    const habitsToday = habits.filter((habit) => habit.schedule_days.includes(weekday));
    const routinesToday = routines.filter((routine) => scheduledToday(routine, weekday));
    const activeSession = sessions.find((session) => session.status === "in_progress") ?? null;
    const completedToday = sessions.filter(
      (session) => session.status === "completed" && session.occurred_on === todayIso(),
    );
    return {
      user,
      tasksDueToday,
      pendingTasks,
      habitsToday,
      routinesToday,
      activeSession,
      completedToday,
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading home…" />
    </main>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f0f7fc_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <HomeDashboard
          userName={loaderData.user.name}
          tasksDueToday={loaderData.tasksDueToday}
          pendingTasks={loaderData.pendingTasks}
          habitsToday={loaderData.habitsToday}
          routinesToday={loaderData.routinesToday}
          activeSession={loaderData.activeSession}
          completedToday={loaderData.completedToday}
        />
      </main>
    </div>
  );
}
