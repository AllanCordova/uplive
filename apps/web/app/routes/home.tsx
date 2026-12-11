import { Flex, Spin, Typography } from "antd";
import type { Route } from "./+types/home";
import { taskServices } from "../tasks/composition";
import { TaskList } from "../tasks/ui/task-list";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "upLive — Tasks" },
    { name: "description", content: "Manage your todolist with upLive." },
  ];
}

export async function clientLoader() {
  return { tasks: await taskServices.listTasks() };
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
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10">
      <Flex vertical gap={8} className="mb-8">
        <Typography.Text type="secondary" className="!text-xs !font-semibold !tracking-[0.12em] !uppercase">
          upLive
        </Typography.Text>
        <Typography.Title level={2} className="!mb-0">
          Todolist
        </Typography.Title>
        <Typography.Paragraph type="secondary" className="!mb-0">
          Create, edit, and drag tasks to keep your routine clear and ordered.
        </Typography.Paragraph>
      </Flex>
      <TaskList initialTasks={loaderData.tasks} services={taskServices} />
    </main>
  );
}
