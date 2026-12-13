import type { NutritionGoalInput } from "./nutrition";

export type BiologicalSex = "male" | "female";
export type ActivityLevel = "sedentary" | "light" | "moderate" | "active" | "very_active";
export type GoalDirection = "lose" | "maintain" | "gain";

export type TdeeInput = {
  sex: BiologicalSex;
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevel;
  direction: GoalDirection;
};

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const DIRECTION_DELTA: Record<GoalDirection, number> = {
  lose: -400,
  maintain: 0,
  gain: 250,
};

export const ACTIVITY_OPTIONS: Array<{ value: ActivityLevel; label: string }> = [
  { value: "sedentary", label: "Sedentary (desk job, little exercise)" },
  { value: "light", label: "Lightly active (1–3 days/week)" },
  { value: "moderate", label: "Moderately active (3–5 days/week)" },
  { value: "active", label: "Very active (6–7 days/week)" },
  { value: "very_active", label: "Athlete / physical job" },
];

export const DIRECTION_OPTIONS: Array<{ value: GoalDirection; label: string }> = [
  { value: "lose", label: "Lose fat (−400 kcal)" },
  { value: "maintain", label: "Maintain weight" },
  { value: "gain", label: "Lean gain (+250 kcal)" },
];

/** Mifflin-St Jeor TDEE estimate with balanced fitness macro targets (editable). */
export function estimateNutritionTargets(input: TdeeInput): NutritionGoalInput {
  const bmr =
    10 * input.weightKg +
    6.25 * input.heightCm -
    5 * input.ageYears +
    (input.sex === "male" ? 5 : -161);
  const tdee = bmr * ACTIVITY_MULTIPLIERS[input.activity];
  const calories = Math.max(1200, Math.round((tdee + DIRECTION_DELTA[input.direction]) / 10) * 10);

  const proteinG = Math.round(input.weightKg * 1.8);
  const fatG = Math.round((calories * 0.25) / 9);
  const remainingKcal = Math.max(0, calories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingKcal / 4);

  return {
    calories_target: calories,
    protein_target_g: proteinG,
    carbs_target_g: carbsG,
    fat_target_g: fatG,
  };
}
