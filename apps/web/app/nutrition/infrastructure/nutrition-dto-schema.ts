import { z } from "zod";
import {
  FOOD_SOURCES,
  GOAL_DIRECTIONS,
  MEAL_SLOTS,
  SERVING_UNITS,
  type DailyDiary,
  type ExternalFood,
  type Food,
  type MealEntry,
  type NutritionGoal,
} from "../domain/nutrition";

export const nutritionGoalDtoSchema: z.ZodType<NutritionGoal> = z.object({
  calories_target: z.number(),
  protein_target_g: z.number(),
  carbs_target_g: z.number(),
  fat_target_g: z.number(),
  goal_direction: z.enum(GOAL_DIRECTIONS).optional().default("maintain"),
  weekly_rate_kg: z.number().optional().default(0),
  updated_at: z.string(),
});

export const foodDtoSchema: z.ZodType<Food> = z.object({
  id: z.number(),
  name: z.string(),
  brand: z.string().nullable(),
  serving_size: z.number(),
  serving_unit: z.enum(SERVING_UNITS),
  calories: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
  source: z.enum(FOOD_SOURCES),
  external_id: z.string().nullable(),
  image_url: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  archived: z.boolean(),
  recent: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const foodsDtoSchema = z.array(foodDtoSchema);

export const externalFoodDtoSchema: z.ZodType<ExternalFood> = z.object({
  external_id: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  serving_size: z.number(),
  serving_unit: z.enum(SERVING_UNITS),
  calories: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
  image_url: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? null),
});

export const externalFoodsDtoSchema = z.array(externalFoodDtoSchema);

export const mealEntryDtoSchema: z.ZodType<MealEntry> = z.object({
  id: z.number(),
  food_id: z.number().nullable(),
  occurred_on: z.string(),
  meal_slot: z.enum(MEAL_SLOTS),
  name: z.string(),
  image_url: z
    .string()
    .nullable()
    .optional()
    .transform((value) => value ?? null),
  quantity: z.number(),
  unit: z.string(),
  calories: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
  position: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const mealEntriesDtoSchema = z.array(mealEntryDtoSchema);

export const dailyDiaryDtoSchema: z.ZodType<DailyDiary> = z.object({
  date: z.string(),
  goal: nutritionGoalDtoSchema,
  totals: z.object({
    calories: z.number(),
    protein_g: z.number(),
    carbs_g: z.number(),
    fat_g: z.number(),
  }),
  entries: mealEntriesDtoSchema,
  workout_kcal: z.number(),
  basal_kcal: z.number().nullable(),
  workout_note: z.string().nullable(),
  profile_complete: z.boolean(),
  include_workout_calories_in_target: z.boolean(),
  displayed_calories_target: z.number(),
});
