import { Flex, Spin, Typography } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { taskServices } from "../tasks/composition";
import { TaskList } from "../tasks/ui/task-list";

export function meta(_args: Route.MetaArgs) {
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
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading schedule…" />
    </main>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f3faf5_0%,#f5f5f5_42%,#f5f5f5_100%)]">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <Typography.Title level={2} className="!mb-0">
            Daily schedule
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Checklist your day — due dates, clock times, priority, and important pins.
          </Typography.Paragraph>
        </Flex>
        <TaskList initialTasks={loaderData.tasks} services={taskServices} />
      </main>
    </div>
  );
}
