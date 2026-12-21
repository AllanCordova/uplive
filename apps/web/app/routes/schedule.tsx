import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/schedule";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { DailyNavSwitcher } from "../components/daily-nav-switcher";
import { PageHeader } from "../components/page-header";
import { taskServices } from "../tasks/composition";
import { TaskList } from "../tasks/ui/task-list";

export function meta() {
  return [
    { title: "upLive — Schedule" },
    { name: "description", content: "Plan your day with upLive." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const tasks = await taskServices.listTasks({ status: "pending" });
    return { user, tasks };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading schedule…" />
    </main>
  );
}

export default function ScheduleRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <DailyNavSwitcher active="schedule" />
        <PageHeader
          title="Daily schedule"
          subtitle="Checklist your day — due dates, clock times, priority, and important pins."
        />
        <TaskList initialTasks={loaderData.tasks} services={taskServices} />
      </main>
    </div>
  );
}
