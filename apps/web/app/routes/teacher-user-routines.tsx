import { App, Button, Spin } from "antd";
import { useState } from "react";
import { Link, useRevalidator } from "react-router";
import type { Route } from "./+types/teacher-user-routines";
import { AppHeader } from "../auth/ui/app-header";
import { requireTeacher } from "../auth/require-teacher";
import { PageHeader } from "../components/page-header";
import { teacherServices } from "../teacher/composition";
import { TeacherRoutineList } from "../teacher/ui/teacher-routine-list";
import type { Routine } from "../workouts/domain/workout";

export function meta({ loaderData }: Route.MetaArgs) {
  return [{ title: loaderData?.student ? `upLive — ${loaderData.student.name} workouts` : "upLive — Workouts" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const user = await requireTeacher();
  const userId = Number(params.userId);
  const [student, routines] = await Promise.all([
    teacherServices.showUser(userId),
    teacherServices.listRoutines(userId),
  ]);
  return { user, student, routines };
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-4">
      <Spin size="large" tip="Loading workouts…" />
    </main>
  );
}

export default function TeacherUserRoutinesRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const revalidator = useRevalidator();
  const [deletingId, setDeletingId] = useState<number>();

  async function deleteRoutine(routine: Routine) {
    setDeletingId(routine.id);
    try {
      await teacherServices.deleteRoutine(loaderData.student.id, routine.id);
      message.success("Workout deleted");
      await revalidator.revalidate();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not delete the workout");
    } finally {
      setDeletingId(undefined);
    }
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: "/teacher", label: "Back to users" }}
          title={`${loaderData.student.name} workouts`}
          subtitle="View or delete the workouts registered on this account."
          actions={
            <Link to={`/teacher/users/${loaderData.student.id}/routines/new`}>
              <Button type="primary">Build workout</Button>
            </Link>
          }
        />
        <TeacherRoutineList
          userId={loaderData.student.id}
          routines={loaderData.routines}
          deletingId={deletingId}
          onDelete={deleteRoutine}
        />
      </main>
    </div>
  );
}
