import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/workout-history";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { workoutServices } from "../workouts/composition";
import { SessionHistory } from "../workouts/ui/session-history";

export function meta() {
  return [{ title: "upLive — Session history" }];
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const activity = new URL(request.url).searchParams.get("activity");
    const sessions = await workoutServices.listSessions();
    return { user, sessions, activity };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading history…" />
    </main>
  );
}

export default function WorkoutHistoryRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 md:py-8">
        <SessionHistory sessions={loaderData.sessions} activity={loaderData.activity} />
      </main>
    </div>
  );
}
