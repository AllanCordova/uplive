import { z } from "zod";
import {
  BIOLOGICAL_SEXES,
  type EnergyBalance,
  type EnergyDay,
  type PerformanceSettings,
} from "../domain/energy-balance";
import type { SportMilestone, SportPractice } from "../domain/sport-practice";
import type { StrengthProgress } from "../domain/strength-progress";

const energyDayDtoSchema: z.ZodType<EnergyDay> = z.object({
  date: z.string(),
  eaten_kcal: z.number(),
  basal_kcal: z.number().nullable(),
  workout_kcal: z.number().nullable(),
  spent_kcal: z.number(),
  balance_kcal: z.number(),
  workout_note: z.string().nullable(),
  calories_target: z.number(),
  displayed_calories_target: z.number(),
});

export const energyBalanceDtoSchema: z.ZodType<EnergyBalance> = z.object({
  from: z.string(),
  to: z.string(),
  include_workout_calories_in_target: z.boolean(),
  profile_complete: z.boolean(),
  notes: z.array(z.string()),
  days: z.array(energyDayDtoSchema),
  eaten_kcal: z.number(),
  spent_kcal: z.number(),
  balance_kcal: z.number(),
});

export const strengthProgressDtoSchema: z.ZodType<StrengthProgress> = z.object({
  from: z.string(),
  to: z.string(),
  score: z.number(),
  volume_load: z.number(),
  progression_hits: z.number(),
  protein_bonus_days: z.number(),
  days: z.array(
    z.object({
      date: z.string(),
      volume_load: z.number(),
      progression_hits: z.number(),
      protein_met: z.boolean(),
      score: z.number(),
    }),
  ),
  muscles: z.object({
    chest: z.enum(["neutral", "low", "mid", "high"]),
    back: z.enum(["neutral", "low", "mid", "high"]),
    shoulders: z.enum(["neutral", "low", "mid", "high"]),
    arms: z.enum(["neutral", "low", "mid", "high"]),
    legs: z.enum(["neutral", "low", "mid", "high"]),
    core: z.enum(["neutral", "low", "mid", "high"]),
  }),
  muscle_sets: z.object({
    chest: z.number(),
    back: z.number(),
    shoulders: z.number(),
    arms: z.number(),
    legs: z.number(),
    core: z.number(),
  }),
});

export const sportMilestoneDtoSchema: z.ZodType<SportMilestone> = z.object({
  id: z.number(),
  activity_name: z.string(),
  title: z.string(),
  distance_km: z.number().nullable(),
  duration_seconds: z.number().nullable(),
  status: z.enum(["open", "completed"]),
  completed_on: z.string().nullable(),
});

export const sportPracticeDtoSchema: z.ZodType<SportPractice> = z.object({
  activities: z.array(
    z.object({
      name: z.string(),
      hours: z.number(),
      level: z.number(),
      sessions: z.array(
        z.object({
          id: z.number(),
          occurred_on: z.string(),
          duration_seconds: z.number(),
          distance_km: z.number(),
        }),
      ),
      milestones: z.array(sportMilestoneDtoSchema),
    }),
  ),
  activity_names: z.array(z.string()),
});

export const performanceSettingsDtoSchema: z.ZodType<PerformanceSettings> = z.object({
  sex: z.enum(BIOLOGICAL_SEXES).nullable(),
  age_years: z.number().nullable(),
  height_cm: z.number().nullable(),
  include_workout_calories_in_target: z.boolean(),
  profile_complete: z.boolean(),
});
