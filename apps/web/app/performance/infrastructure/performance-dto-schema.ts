import { z } from "zod";
import {
  BIOLOGICAL_SEXES,
  type EnergyBalance,
  type EnergyDay,
  type PerformanceSettings,
} from "../domain/energy-balance";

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

export const performanceSettingsDtoSchema: z.ZodType<PerformanceSettings> = z.object({
  sex: z.enum(BIOLOGICAL_SEXES).nullable(),
  age_years: z.number().nullable(),
  height_cm: z.number().nullable(),
  include_workout_calories_in_target: z.boolean(),
  profile_complete: z.boolean(),
});
