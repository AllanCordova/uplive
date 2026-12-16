import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/performance-sport";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { performanceServices } from "../performance/composition";
import { SportDetail } from "../performance/ui/sport-detail";

export function meta({ params }: Route.MetaArgs) {
  return [{ title: `upLive — ${params.activityName}` }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const sports = await performanceServices.getSports();
    const name = decodeURIComponent(params.activityName);
    return { user, activity: sports.activities.find((row) => row.name === name) ?? null };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading sport…" />
    </main>
  );
}

export default function PerformanceSportRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-8 md:py-8">
        <SportDetail activity={loaderData.activity} />
      </main>
    </div>
  );
}
