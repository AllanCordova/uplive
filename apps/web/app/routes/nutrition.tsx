import { Spin } from "antd";
import { redirect } from "react-router";
import type { Route } from "./+types/nutrition";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { localTodayIso } from "../habits/domain/habit";
import { nutritionServices } from "../nutrition/composition";
import { NutritionDiaryView } from "../nutrition/ui/nutrition-diary-view";

export function meta() {
  return [
    { title: "upLive — Nutrition" },
    { name: "description", content: "Track daily calories and macros." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const todayIso = localTodayIso();
    const [diary, foods] = await Promise.all([
      nutritionServices.getDiary(todayIso),
      nutritionServices.listFoods(),
    ]);
    return { user, diary, foods, todayIso };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4">
      <Spin size="large" tip="Loading nutrition…" />
    </main>
  );
}

export default function NutritionRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-5xl px-4 py-5 sm:px-6 md:py-8">
        <NutritionDiaryView
          initialDiary={loaderData.diary}
          initialFoods={loaderData.foods}
          todayIso={loaderData.todayIso}
          services={nutritionServices}
        />
      </main>
    </div>
  );
}
