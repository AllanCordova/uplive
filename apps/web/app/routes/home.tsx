import { Flex, Spin, Typography } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { taskServices } from "../tasks/composition";
import { TaskList } from "../tasks/ui/task-list";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "upLive — Tasks" },
    { name: "description", content: "Manage your todolist with upLive." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const tasks = await taskServices.listTasks();
    return { user, tasks };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading tasks…" />
    </main>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <Typography.Title level={2} className="!mb-0">
            Todolist
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Create, edit, and drag tasks to keep your routine clear and ordered.
          </Typography.Paragraph>
        </Flex>
        <TaskList initialTasks={loaderData.tasks} services={taskServices} />
      </main>
    </div>
  );
}
