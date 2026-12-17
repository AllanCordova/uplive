import { z } from "zod";
import type { ExerciseBurn } from "../domain/exercise-burn";

const exerciseBurnDtoSchema = z.object({
  days: z.array(
    z.object({
      workout_kcal: z.number().nullable(),
      workout_note: z.string().nullable(),
    }),
  ),
});

export function exerciseBurnFromDto(data: unknown): ExerciseBurn {
  const day = exerciseBurnDtoSchema.parse(data).days[0];
  const missingWeight = day?.workout_note === "missing_weight";
  return { kcal: missingWeight ? null : (day?.workout_kcal ?? 0), missingWeight };
}
