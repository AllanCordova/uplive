import { Flex, Spin, Typography } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/habits";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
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
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading habits…" />
    </main>
  );
}

export default function HabitsRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f0f7fc_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <Typography.Title level={2} className="!mb-0">
            Habits
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Check off today&apos;s routines and keep your streak alive.
          </Typography.Paragraph>
        </Flex>
        <HabitList initialHabits={loaderData.habits} services={habitServices} />
      </main>
    </div>
  );
}
