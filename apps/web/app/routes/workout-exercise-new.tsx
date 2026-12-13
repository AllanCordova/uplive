import { App, Card, Flex, Spin, Typography } from "antd";
import { redirect, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/workout-exercise-new";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { workoutServices } from "../workouts/composition";
import { ACTIVITY_KINDS, type ActivityKind } from "../workouts/domain/workout";
import { ExerciseForm } from "../workouts/ui/exercise-form";

export function meta() {
  return [{ title: "upLive — New custom exercise" }];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    return { user };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading…" />
    </main>
  );
}

function safeReturnTo(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/workouts") || raw.startsWith("//")) return null;
  return raw;
}

function parseActivityKind(raw: string | null): ActivityKind | undefined {
  if (raw && (ACTIVITY_KINDS as readonly string[]).includes(raw)) {
    return raw as ActivityKind;
  }
  return undefined;
}

export default function WorkoutExerciseNewRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const initialActivityKind = parseActivityKind(searchParams.get("activityKind"));

  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to={returnTo ?? undefined} fallbackTo="/workouts/exercises" label="Back" />
          <Typography.Title level={2} className="!mb-0">
            New custom exercise
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Add a custom exercise with its type, tracking format, muscle group, and notes.
          </Typography.Paragraph>
        </Flex>
        <Card className="shadow-sm">
          <ExerciseForm
            initialActivityKind={initialActivityKind}
            onSubmit={async (input) => {
              const created = await workoutServices.createExercise(input);
              message.success("Exercise created");
              navigate(returnTo ?? `/workouts/exercises/${created.id}`);
            }}
            onCancel={() => navigate(returnTo ?? "/workouts/exercises")}
          />
        </Card>
      </main>
    </div>
  );
}
