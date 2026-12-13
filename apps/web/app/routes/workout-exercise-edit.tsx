import { App, Card, Flex, Spin, Typography } from "antd";
import { redirect, useNavigate, useSearchParams } from "react-router";
import type { Route } from "./+types/workout-exercise-edit";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { workoutServices } from "../workouts/composition";
import { ExerciseForm } from "../workouts/ui/exercise-form";

export function meta({ loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData?.exercise
        ? `upLive — Edit ${loaderData.exercise.name}`
        : "upLive — Edit custom exercise",
    },
  ];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const exercise = await workoutServices.showExercise(Number(params.exerciseId));
    if (!exercise.custom) throw redirect(`/workouts/exercises/${exercise.id}`);
    return { user, exercise };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/workouts/exercises");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading exercise…" />
    </main>
  );
}

function safeReturnTo(raw: string | null): string | null {
  if (!raw || !raw.startsWith("/workouts") || raw.startsWith("//")) return null;
  return raw;
}

export default function WorkoutExerciseEditRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const exercisePath = `/workouts/exercises/${loaderData.exercise.id}`;

  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10">
        <Flex vertical gap={8} className="mb-8">
          <BackButton to={returnTo ?? exercisePath} label="Back" />
          <Typography.Title level={2} className="!mb-0">
            Edit custom exercise
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Update details, tracking format, or media for this custom exercise.
          </Typography.Paragraph>
        </Flex>
        <Card className="shadow-sm">
          <ExerciseForm
            initial={loaderData.exercise}
            submitLabel="Save changes"
            onSubmit={async (input) => {
              await workoutServices.updateExercise(loaderData.exercise.id, input);
              message.success("Exercise updated");
              navigate(returnTo ?? exercisePath);
            }}
            onCancel={() => navigate(returnTo ?? exercisePath)}
          />
        </Card>
      </main>
    </div>
  );
}
