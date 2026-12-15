import { z } from "zod";
import type { AdaptiveSuggestion, BodyWeightLog } from "../domain/body-weight";
import { nutritionGoalDtoSchema } from "./nutrition-dto-schema";

export const bodyWeightLogDtoSchema: z.ZodType<BodyWeightLog> = z.object({
  id: z.number(),
  occurred_on: z.string(),
  weight_kg: z.number(),
  notes: z.string().nullable(),
  trend_kg: z.number().nullable(),
  delta_from_trend_kg: z.number().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const bodyWeightLogsDtoSchema = z.array(bodyWeightLogDtoSchema);

export const adaptiveSuggestionDtoSchema: z.ZodType<AdaptiveSuggestion> = z.object({
  status: z.enum(["ready", "insufficient_data"]),
  as_of_date: z.string(),
  window_days: z.number(),
  logged_food_days: z.number(),
  required_food_days: z.number(),
  weight_logs_count: z.number(),
  required_weight_logs: z.number(),
  weight_span_days: z.number(),
  required_span_days: z.number(),
  avg_intake_kcal: z.number().nullable(),
  estimated_tdee_kcal: z.number().nullable(),
  weekly_weight_delta_kg: z.number().nullable(),
  current_goal: nutritionGoalDtoSchema,
  suggested_goal: z
    .object({
      calories_target: z.number(),
      protein_target_g: z.number(),
      carbs_target_g: z.number(),
      fat_target_g: z.number(),
    })
    .nullable(),
  delta_calories: z.number().nullable(),
  reason: z.string(),
});
