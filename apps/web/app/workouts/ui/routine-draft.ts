import type { Weekday } from "../../habits/domain/habit";
import type { Routine, RoutineExerciseInput, RoutineInput } from "../domain/workout";

export type ExerciseDraft = RoutineExerciseInput & {
  draftKey: string;
  name: string;
  measure_kind: string;
};

export function newDraftKey() {
  return crypto.randomUUID();
}

export function moveDraft(drafts: ExerciseDraft[], activeKey: string, overKey: string) {
  const from = drafts.findIndex((item) => item.draftKey === activeKey);
  const to = drafts.findIndex((item) => item.draftKey === overKey);
  if (from < 0 || to < 0 || from === to) return drafts;
  const next = drafts.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

export type RoutineFormValues = {
  name: string;
  notes?: string;
  schedule_days?: Weekday[];
  repeats?: boolean;
  habit_id?: number | null;
};

export function draftsFromRoutine(routine?: Routine): ExerciseDraft[] {
  return (routine?.exercises ?? []).map((item) => ({
    draftKey: `saved-${item.id}`,
    exercise_id: item.exercise_id,
    name: item.exercise_name,
    measure_kind: item.measure_kind,
    target_sets: item.target_sets,
    target_reps: item.target_reps,
    target_weight: item.target_weight,
    target_duration_seconds: item.target_duration_seconds,
    target_distance_km: item.target_distance_km,
    target_intensity: item.target_intensity,
  }));
}

export function initialRoutineValues(routine?: Routine): Partial<RoutineFormValues> {
  return {
    name: routine?.name,
    notes: routine?.notes ?? undefined,
    schedule_days: (routine?.schedule_days as Weekday[] | undefined) ?? [1, 3, 5],
    repeats: routine?.repeats ?? true,
    habit_id: routine?.habit_id ?? undefined,
  };
}

export function buildRoutineInput(values: RoutineFormValues, drafts: ExerciseDraft[]): RoutineInput {
  return {
    name: values.name.trim(),
    notes: values.notes?.trim() ?? "",
    schedule_days: values.schedule_days ?? [],
    repeats: values.repeats ?? true,
    habit_id: values.habit_id ?? null,
    exercises: drafts.map(({ name: _name, measure_kind: _kind, draftKey: _key, ...row }) => row),
  };
}
