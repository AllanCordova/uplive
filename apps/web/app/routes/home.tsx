import { App, Spin } from "antd";
import { useState } from "react";
import { redirect, useNavigate } from "react-router";
import type { Route } from "./+types/home";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import type { Weekday } from "../habits/domain/habit";
import { habitServices } from "../habits/composition";
import { HomeDashboard } from "../home/ui/home-dashboard";
import { nutritionServices } from "../nutrition/composition";
import { performanceServices } from "../performance/composition";
import { weekRangeContaining } from "../performance/domain/week-range";
import { taskServices } from "../tasks/composition";
import { workoutServices } from "../workouts/composition";
import { scheduledToday, todayIso } from "../workouts/ui/routine-schedule";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "upLive — Home" },
    { name: "description", content: "Your day at a glance — schedule, habits, and today’s workout." },
  ];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    const weekday = new Date().getDay() as Weekday;
    const today = todayIso();
    const week = weekRangeContaining(today);
    const [tasksDueToday, pendingTasks, habits, routines, sessions, restDays, nutritionDiary, energyBalance] =
      await Promise.all([
        taskServices.listTasks({ status: "pending", due: "today" }),
        taskServices.listTasks({ status: "pending" }),
        habitServices.listHabits(false),
        workoutServices.listRoutines(false),
        workoutServices.listSessions(),
        workoutServices.listRestDays(),
        nutritionServices.getDiary(today),
        performanceServices.getEnergyBalance(week.from, week.to, today),
      ]);
    const habitsToday = habits.filter((habit) => habit.schedule_days.includes(weekday));
    const routinesToday = routines.filter((routine) => scheduledToday(routine, weekday));
    const activeSession = sessions.find((session) => session.status === "in_progress") ?? null;
    const completedToday = sessions.filter(
      (session) => session.status === "completed" && session.occurred_on === today,
    );
    return {
      user,
      tasksDueToday,
      pendingTasks,
      habitsToday,
      routines,
      routinesToday,
      activeSession,
      completedToday,
      nutritionDiary,
      energyBalance,
      restMarked: restDays.some((day) => day.occurred_on === today),
    };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading home…" />
    </main>
  );
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [restMarked, setRestMarked] = useState(loaderData.restMarked);
  const today = todayIso();

  async function startRoutine(routineId: number) {
    setBusy(true);
    try {
      const session = await workoutServices.startSession({
        routine_id: routineId,
        occurred_on: today,
      });
      navigate(`/workouts/sessions/${session.id}`);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not start");
    } finally {
      setBusy(false);
    }
  }

  async function setRest(rest: boolean) {
    setBusy(true);
    try {
      const days = await workoutServices.setRestDay(today, rest);
      setRestMarked(days.some((day) => day.occurred_on === today));
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not update rest");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <HomeDashboard
          userName={loaderData.user.name}
          tasksDueToday={loaderData.tasksDueToday}
          pendingTasks={loaderData.pendingTasks}
          habitsToday={loaderData.habitsToday}
          routines={loaderData.routines}
          routinesToday={loaderData.routinesToday}
          activeSession={loaderData.activeSession}
          completedToday={loaderData.completedToday}
          nutritionDiary={loaderData.nutritionDiary}
          energyBalance={loaderData.energyBalance}
          restMarked={restMarked}
          busy={busy}
          onStart={(routineId) => void startRoutine(routineId)}
          onMarkRest={() => void setRest(true)}
          onClearRest={() => void setRest(false)}
        />
      </main>
    </div>
  );
}
