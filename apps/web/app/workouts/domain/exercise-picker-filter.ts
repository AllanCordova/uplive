import type { ActivityKind, Exercise, MuscleGroup } from "./workout";

export type ExercisePickerFilter = {
  query: string;
  kind: ActivityKind;
  group?: MuscleGroup;
  homeOnly: boolean;
};

export function matchesExercisePicker(exercise: Exercise, filter: ExercisePickerFilter): boolean {
  const needle = filter.query.trim().toLowerCase();
  if (needle && !exercise.name.toLowerCase().includes(needle)) return false;
  if (exercise.activity_kind !== filter.kind) return false;
  if (filter.kind === "strength" && filter.group && exercise.muscle_group !== filter.group) return false;
  if (filter.homeOnly && !exercise.home) return false;
  return true;
}
