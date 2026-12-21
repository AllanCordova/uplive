import { App, Spin } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import type { Route } from "./+types/teacher-user-routine";
import { AppHeader } from "../auth/ui/app-header";
import { requireTeacher } from "../auth/require-teacher";
import { PageHeader } from "../components/page-header";
import { teacherServices } from "../teacher/composition";
import { TeacherRoutineDetail } from "../teacher/ui/teacher-routine-detail";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.routine ? `upLive — ${loaderData.routine.name}` : "upLive — Workout" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const user = await requireTeacher();
  const userId = Number(params.userId);
  const routineId = Number(params.routineId);
  const [student, routine, exercises] = await Promise.all([
    teacherServices.showUser(userId),
    teacherServices.showRoutine(userId, routineId),
    teacherServices.listExercises(userId),
  ]);
  return { user, student, routine, exercises };
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading workout…" />
    </main>
  );
}

export default function TeacherUserRoutineRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function deleteRoutine() {
    setBusy(true);
    try {
      await teacherServices.deleteRoutine(loaderData.student.id, loaderData.routine.id);
      message.success("Workout deleted");
      navigate(`/teacher/users/${loaderData.student.id}/routines`);
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not delete the workout");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: `/teacher/users/${loaderData.student.id}/routines`, label: "Back to workouts" }}
          title={loaderData.student.name}
        />
        <TeacherRoutineDetail
          routine={loaderData.routine}
          exercises={loaderData.exercises}
          busy={busy}
          onDelete={deleteRoutine}
        />
      </main>
    </div>
  );
}
