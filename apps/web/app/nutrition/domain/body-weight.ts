import { z } from "zod";
import type { GoalDirection, NutritionGoal } from "./nutrition";

export type BodyWeightLog = {
  id: number;
  occurred_on: string;
  weight_kg: number;
  notes: string | null;
  trend_kg: number | null;
  delta_from_trend_kg: number | null;
  created_at: string;
  updated_at: string;
};

export type BodyWeightInput = {
  weight_kg: number;
  notes?: string | null;
};

export type SuggestedGoalTargets = {
  calories_target: number;
  protein_target_g: number;
  carbs_target_g: number;
  fat_target_g: number;
};

export type AdaptiveSuggestion = {
  status: "ready" | "insufficient_data";
  as_of_date: string;
  window_days: number;
  logged_food_days: number;
  required_food_days: number;
  weight_logs_count: number;
  required_weight_logs: number;
  weight_span_days: number;
  required_span_days: number;
  avg_intake_kcal: number | null;
  estimated_tdee_kcal: number | null;
  weekly_weight_delta_kg: number | null;
  current_goal: NutritionGoal;
  suggested_goal: SuggestedGoalTargets | null;
  delta_calories: number | null;
  reason: string;
};

export const GOAL_DIRECTION_LABELS: Record<GoalDirection, string> = {
  lose: "Lose weight",
  maintain: "Maintain",
  gain: "Gain weight",
};

export const WEEKLY_RATE_OPTIONS = [0.25, 0.5, 0.75] as const;

export const bodyWeightInputSchema = z.object({
  occurred_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date format"),
  weight_kg: z
    .number()
    .gt(20, "Weight must be greater than 20 kg")
    .lte(400, "Weight must be 400 kg or less"),
  notes: z.string().trim().max(300, "Notes must be 300 characters or less").optional().nullable(),
});
