import { App, Card, Spin } from "antd";
import { redirect, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/workout-exercise-new";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { PageHeader } from "../components/page-header";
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
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-4">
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
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: returnTo ?? undefined, fallbackTo: "/workouts/exercises", label: "Back" }}
          title="New custom exercise"
          subtitle="Add a custom exercise with its type, tracking format, muscle group, and notes."
        />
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
