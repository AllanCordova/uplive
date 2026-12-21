import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/habits";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { DailyNavSwitcher } from "../components/daily-nav-switcher";
import { habitServices } from "../habits/composition";
import { HabitList } from "../habits/ui/habit-list";

export function meta() {
  return [
    { title: "upLive — Habits" },
    { name: "description", content: "Build streaks with daily habits." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const habits = await habitServices.listHabits(false);
    return { user, habits };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl items-center justify-center px-4">
      <Spin size="large" tip="Loading habits…" />
    </main>
  );
}

export default function HabitsRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 md:py-8">
        <DailyNavSwitcher active="habits" />
        <HabitList initialHabits={loaderData.habits} services={habitServices} />
      </main>
    </div>
  );
}
