import { z } from "zod";

const optionalNumber = z.number().nullable().optional();
const weekday = z.number().int().min(0).max(6);

export const llmRoutineExerciseSchema = z.object({
  name: z.string().min(1),
  target_sets: z.number().int().positive(),
  target_reps: optionalNumber,
  target_weight: optionalNumber,
  target_duration_seconds: optionalNumber,
  target_distance_km: optionalNumber,
  target_intensity: optionalNumber,
});

export const llmRoutineSchema = z.object({
  name: z.string().min(1),
  notes: z.string().nullable().optional(),
  schedule_days: z.union([weekday, z.array(weekday)]).optional().transform((value) => {
    if (value === undefined) return undefined;
    return [...new Set(Array.isArray(value) ? value : [value])].sort((left, right) => left - right);
  }),
  repeats: z.boolean().optional(),
  exercises: z.array(llmRoutineExerciseSchema).min(1),
});

export const llmRoutinePayloadSchema = z.union([
  llmRoutineSchema,
  z.array(llmRoutineSchema).min(1),
  z.object({ routines: z.array(llmRoutineSchema).min(1) }),
]);

export type LlmRoutine = z.infer<typeof llmRoutineSchema>;
export type LlmRoutinePayload = z.infer<typeof llmRoutinePayloadSchema>;

export function routinesFromPayload(payload: LlmRoutinePayload): LlmRoutine[] {
  if (Array.isArray(payload)) return payload;
  if ("routines" in payload) return payload.routines;
  return [payload];
}
