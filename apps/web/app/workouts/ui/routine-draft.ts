import type { RoutineExerciseInput } from "../domain/workout";

export type ExerciseDraft = RoutineExerciseInput & { name: string; measure_kind: string };
