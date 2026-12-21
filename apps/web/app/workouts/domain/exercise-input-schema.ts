import { z } from "zod";
import {
  ACTIVITY_KINDS,
  MEASURE_KINDS,
  MUSCLE_GROUPS,
  type ActivityKind,
  type Exercise,
  type MeasureKind,
} from "./workout";

export function isHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const exerciseInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  activity_kind: z.enum(ACTIVITY_KINDS),
  measure_kind: z.enum(MEASURE_KINDS),
  muscle_group: z.enum(MUSCLE_GROUPS),
  supports_distance: z.boolean().optional(),
  home: z.boolean().optional(),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be at most 2000 characters")
    .optional()
    .transform((value) => (value ? value : null)),
  gif_url: z
    .string()
    .trim()
    .optional()
    .refine((value) => !value || isHttpUrl(value), "Enter a valid http(s) URL")
    .transform((value) => (value ? value : null)),
});

export type ExerciseInputForm = z.infer<typeof exerciseInputSchema>;
export type ExerciseFieldErrors = Partial<Record<keyof ExerciseInputForm, string>>;

export function defaultMeasureKind(activityKind: ActivityKind): MeasureKind {
  return activityKind === "strength" ? "weight_reps" : "intensity_duration";
}

export function initialExerciseValues(
  initial?: Exercise,
  initialActivityKind: ActivityKind = "strength",
) {
  const activity_kind = initial?.activity_kind ?? initialActivityKind;
  return {
    name: initial?.name ?? "",
    activity_kind,
    measure_kind: initial?.measure_kind ?? defaultMeasureKind(activity_kind),
    muscle_group: initial?.muscle_group ?? "other",
    supports_distance: initial?.supports_distance ?? activity_kind === "cardio",
    home: initial?.home ?? false,
    description: initial?.description ?? "",
    gif_url: initial?.gif_url ?? "",
  };
}

export function mapExerciseFieldErrors(error: z.ZodError<ExerciseInputForm>): ExerciseFieldErrors {
  const next: ExerciseFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ExerciseInputForm | undefined;
    if (key) next[key] ??= issue.message;
  }
  return next;
}
