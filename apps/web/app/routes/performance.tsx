import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/performance";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { habitServices } from "../habits/composition";
import { localTodayIso } from "../habits/domain/habit";
import { nutritionServices } from "../nutrition/composition";
import { performanceServices } from "../performance/composition";
import type { PerformanceGraphExtraData } from "../performance/domain/graph-types";
import { weekRangeContaining } from "../performance/domain/week-range";
import { PerformanceView } from "../performance/ui/performance-view";
import { taskServices } from "../tasks/composition";

export function meta() {
  return [
    { title: "upLive — Performance" },
    { name: "description", content: "Estimated calories eaten versus calories spent." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const today = localTodayIso();
    const week = weekRangeContaining(today);
    const [settings, balance, strength, sports] = await Promise.all([
      performanceServices.getSettings(),
      performanceServices.getEnergyBalance(week.from, week.to, today),
      performanceServices.getStrength(today),
      performanceServices.getSports(),
    ]);
    return { user, settings, balance, strength, sports };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[90rem] items-center justify-center px-4 sm:px-8">
      <Spin size="large" tip="Loading performance…" />
    </main>
  );
}

async function loadGraphDomains(): Promise<PerformanceGraphExtraData> {
  const [habits, tasks, diary] = await Promise.allSettled([
    habitServices.listHabits(false),
    taskServices.listTasks(),
    nutritionServices.getDiary(localTodayIso()),
  ]);
  return {
    habits: habits.status === "fulfilled" ? habits.value : undefined,
    tasks: tasks.status === "fulfilled" ? tasks.value : undefined,
    diary: diary.status === "fulfilled" ? diary.value : undefined,
  };
}

export default function PerformanceRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-8 lg:px-10 md:py-8">
        <PerformanceView
          userName={loaderData.user.name}
          initialBalance={loaderData.balance}
          initialSettings={loaderData.settings}
          strength={loaderData.strength}
          sports={loaderData.sports}
          todayIso={localTodayIso()}
          services={performanceServices}
          loadGraphData={loadGraphDomains}
        />
      </main>
    </div>
  );
}
