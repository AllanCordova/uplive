import { z } from "zod";
import type { Exercise, RestDay, Routine, WorkoutSession } from "../domain/workout";
import { ACTIVITY_KINDS, MEASURE_KINDS, MUSCLE_GROUPS, SESSION_STATUSES } from "../domain/workout";

export const exerciseDtoSchema: z.ZodType<Exercise> = z.object({
  id: z.number(),
  name: z.string(),
  measure_kind: z.enum(MEASURE_KINDS),
  activity_kind: z.enum(ACTIVITY_KINDS),
  muscle_group: z.enum(MUSCLE_GROUPS),
  description: z.string().nullable(),
  gif_url: z.string().nullable(),
  supports_distance: z.boolean().optional().default(false),
  home: z.boolean().optional().default(false),
  custom: z.boolean().optional().default(true),
  archived: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const exercisesDtoSchema = z.array(exerciseDtoSchema);

export const routineDtoSchema: z.ZodType<Routine> = z.object({
  id: z.number(),
  name: z.string(),
  notes: z.string().nullable(),
  cover_url: z.string().nullable(),
  position: z.number(),
  archived: z.boolean(),
  schedule_days: z.array(z.number().int().min(0).max(6)),
  repeats: z.boolean(),
  habit_id: z.number().nullable().optional().transform((value) => value ?? null),
  exercises: z.array(
    z.object({
      id: z.number(),
      exercise_id: z.number(),
      exercise_name: z.string(),
      measure_kind: z.enum(MEASURE_KINDS),
      position: z.number(),
      target_sets: z.number(),
      target_reps: z.number().nullable(),
      target_weight: z.number().nullable(),
      target_duration_seconds: z.number().nullable(),
      target_distance_km: z.number().nullable().optional().transform((value) => value ?? null),
      target_intensity: z.number().nullable(),
    }),
  ),
  created_at: z.string(),
  updated_at: z.string(),
});

export const routinesDtoSchema = z.array(routineDtoSchema);

const previousSetSchema = z
  .object({
    weight: z.number().nullable(),
    reps: z.number().nullable(),
    duration_seconds: z.number().nullable(),
    distance_km: z.number().nullable().optional().transform((value) => value ?? null),
    intensity: z.number().nullable(),
  })
  .nullable();

const previousSchema = z
  .object({
    weight: z.number().nullable(),
    reps: z.number().nullable(),
    duration_seconds: z.number().nullable(),
    distance_km: z.number().nullable().optional().transform((value) => value ?? null),
    intensity: z.number().nullable(),
    suggested_weight: z.number().nullable(),
    suggested_reps: z.number().nullable(),
    suggested_intensity: z.number().nullable(),
  })
  .nullable();

export const sessionDtoSchema: z.ZodType<WorkoutSession> = z.object({
  id: z.number(),
  routine_id: z.number().nullable(),
  linked_habit_id: z.number().nullable().optional().transform((value) => value ?? null),
  habit_incremented: z.boolean().optional().default(false),
  name: z.string(),
  status: z.enum(SESSION_STATUSES),
  occurred_on: z.string(),
  started_at: z.string(),
  completed_at: z.string().nullable(),
  exercises: z.array(
    z.object({
      id: z.number(),
      exercise_id: z.number().nullable(),
      exercise_name: z.string(),
      activity_kind: z.enum(ACTIVITY_KINDS).optional().default("strength"),
      measure_kind: z.enum(MEASURE_KINDS),
      supports_distance: z.boolean().optional().default(false),
      position: z.number(),
      previous: previousSchema,
      sets: z.array(
        z.object({
          id: z.number(),
          position: z.number(),
          weight: z.number().nullable(),
          reps: z.number().nullable(),
          duration_seconds: z.number().nullable(),
          distance_km: z.number().nullable().optional().transform((value) => value ?? null),
          intensity: z.number().nullable(),
          completed: z.boolean(),
          previous: previousSetSchema.optional().transform((value) => value ?? null),
        }),
      ),
    }),
  ),
  created_at: z.string(),
  updated_at: z.string(),
});

export const sessionsDtoSchema = z.array(sessionDtoSchema);

export const restDayDtoSchema: z.ZodType<RestDay> = z.object({
  occurred_on: z.string(),
});

export const restDaysDtoSchema = z.array(restDayDtoSchema);
