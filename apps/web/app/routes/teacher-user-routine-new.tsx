import { App, Spin } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import type { Route } from "./+types/teacher-user-routine-new";
import { AppHeader } from "../auth/ui/app-header";
import { requireTeacher } from "../auth/require-teacher";
import { PageHeader } from "../components/page-header";
import { teacherServices } from "../teacher/composition";
import { routineInputFromDraft, type ParsedLlmRoutine } from "../teacher/domain/parse-llm-routine";
import { LlmRoutinePanel } from "../teacher/ui/llm-routine-panel";
import type { Routine } from "../workouts/domain/workout";
import { RoutineBuilder } from "../workouts/ui/routine-builder";

export function meta() {
  return [{ title: "upLive — Build workout" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const user = await requireTeacher();
  const userId = Number(params.userId);
  const [student, exercises, habits] = await Promise.all([
    teacherServices.showUser(userId),
    teacherServices.listExercises(userId),
    teacherServices.listHabits(userId),
  ]);
  return {
    user,
    student,
    exercises,
    habits: habits.map(({ id, title }) => ({ id, title })),
  };
}

export function HydrateFallback() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-7xl items-center justify-center px-4">
      <Spin size="large" tip="Loading routine builder…" />
    </main>
  );
}

export default function TeacherUserRoutineNewRoute({ loaderData }: Route.ComponentProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<Routine>();
  const [draftKey, setDraftKey] = useState(0);
  const [editingIndex, setEditingIndex] = useState<number>();
  const [savedIndexes, setSavedIndexes] = useState<number[]>([]);
  const [batchSize, setBatchSize] = useState(0);

  async function saveRoutines(routines: ParsedLlmRoutine[]) {
    for (const item of routines) {
      await teacherServices.createRoutine(loaderData.student.id, routineInputFromDraft(item.routine));
    }
    message.success(routines.length > 1 ? "Routines saved for this user" : "Routine saved for this user");
    navigate("/teacher");
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-7xl px-4 py-5 md:py-10">
        <PageHeader
          back={{ to: "/teacher", label: "Back to users" }}
          title={`Build workout for ${loaderData.student.name}`}
          subtitle="Paste one routine or a full list of days, preview them, then edit before saving."
        />
        <LlmRoutinePanel
          studentName={loaderData.student.name}
          exercises={loaderData.exercises}
          savedIndexes={savedIndexes}
          onPreview={(count) => {
            setBatchSize(count);
            setSavedIndexes([]);
          }}
          onApply={(routine, index) => {
            setDraft(routine);
            setEditingIndex(index);
            setDraftKey((value) => value + 1);
          }}
          onSaveAll={saveRoutines}
        />
        <RoutineBuilder
          key={draftKey}
          hideCover
          title="Routine setup"
          exercises={loaderData.exercises}
          habits={loaderData.habits}
          routine={draft}
          onOpenExercise={() => undefined}
          onLeave={() => navigate("/teacher")}
          onSubmit={async (input) => {
            await teacherServices.createRoutine(loaderData.student.id, input);
            if (batchSize > 1 && editingIndex !== undefined) {
              const nextSaved = [...savedIndexes, editingIndex];
              setSavedIndexes(nextSaved);
              setDraft(undefined);
              setEditingIndex(undefined);
              setDraftKey((value) => value + 1);
              if (nextSaved.length >= batchSize) {
                message.success("Routines saved for this user");
                navigate("/teacher");
                return;
              }
              message.success("Routine saved. Save the remaining days from the preview.");
              return;
            }
            message.success("Routine saved for this user");
            navigate("/teacher");
          }}
        />
      </main>
    </div>
  );
}
