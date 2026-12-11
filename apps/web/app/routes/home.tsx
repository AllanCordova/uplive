import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import type { Weekday } from "../habits/domain/habit";
import { habitServices } from "../habits/composition";
import { HomeDashboard } from "../home/ui/home-dashboard";
import { taskServices } from "../tasks/composition";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "upLive — Home" },
    { name: "description", content: "Your day at a glance — schedule and habits." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const weekday = new Date().getDay() as Weekday;
    const [tasksDueToday, pendingTasks, habits] = await Promise.all([
      taskServices.listTasks({ status: "pending", due: "today" }),
      taskServices.listTasks({ status: "pending" }),
      habitServices.listHabits(false),
    ]);
    const habitsToday = habits.filter((habit) => habit.schedule_days.includes(weekday));
    return { user, tasksDueToday, pendingTasks, habitsToday };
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
        />
      </main>
    </div>
  );
}
