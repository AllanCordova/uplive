import { Button, Flex, Spin, Typography } from "antd";
import { Link, redirect, useNavigate } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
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
  const navigate = useNavigate();

  async function handleSignOut() {
    await authGateway.signOut();
    navigate("/sign-in");
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10">
      <Flex vertical gap={8} className="mb-8">
        <Flex justify="space-between" align="center" gap={12}>
          <Typography.Text
            type="secondary"
            className="!text-xs !font-semibold !tracking-[0.12em] !uppercase"
          >
            upLive
          </Typography.Text>
          <Flex gap={8} wrap>
            <Typography.Text type="secondary">{loaderData.user.email}</Typography.Text>
            <Link to="/change-password">Change password</Link>
            <Button type="link" className="!p-0" onClick={handleSignOut}>
              Sign out
            </Button>
          </Flex>
        </Flex>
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
