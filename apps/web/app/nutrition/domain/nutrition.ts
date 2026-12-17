export const MEAL_SLOTS = ["breakfast", "lunch", "dinner", "snacks"] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snacks: "Snacks",
};

export const SERVING_UNITS = ["g", "ml", "unit"] as const;
export type ServingUnit = (typeof SERVING_UNITS)[number];

export const FOOD_SOURCES = ["starter", "custom", "open_food_facts"] as const;
export type FoodSource = (typeof FOOD_SOURCES)[number];

export const GOAL_DIRECTIONS = ["lose", "maintain", "gain"] as const;
export type GoalDirection = (typeof GOAL_DIRECTIONS)[number];

export type NutritionGoal = {
  calories_target: number;
  protein_target_g: number;
  carbs_target_g: number;
  fat_target_g: number;
  goal_direction?: GoalDirection;
  weekly_rate_kg?: number;
  updated_at: string;
};

export type NutritionGoalInput = {
  calories_target: number;
  protein_target_g: number;
  carbs_target_g: number;
  fat_target_g: number;
  goal_direction?: GoalDirection;
  weekly_rate_kg?: number;
};

export type Food = {
  id: number;
  name: string;
  brand: string | null;
  serving_size: number;
  serving_unit: ServingUnit;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  source: FoodSource;
  external_id: string | null;
  image_url: string | null;
  archived: boolean;
  recent: boolean;
  created_at: string;
  updated_at: string;
};

export type FoodInput = {
  name: string;
  brand?: string | null;
  serving_size: number;
  serving_unit: ServingUnit;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  source?: FoodSource;
  external_id?: string | null;
  image_url?: string | null;
  archived?: boolean;
};

export const FOOD_GROUPS = ["carb", "protein", "fat", "salad", "fruit", "dairy"] as const;
export type FoodGroup = (typeof FOOD_GROUPS)[number];

export const FOOD_GROUP_LABELS: Record<FoodGroup, string> = {
  carb: "Carbs",
  protein: "Protein",
  fat: "Fat",
  salad: "Salads",
  fruit: "Fruits",
  dairy: "Dairy",
};

export type ExternalFood = {
  external_id: string;
  name: string;
  brand: string | null;
  serving_size: number;
  serving_unit: ServingUnit;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  image_url: string | null;
};

export type MealEntry = {
  id: number;
  food_id: number | null;
  occurred_on: string;
  meal_slot: MealSlot;
  name: string;
  image_url: string | null;
  quantity: number;
  unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  position: number;
  created_at: string;
  updated_at: string;
};

export type MacroTotals = {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type DailyDiary = {
  date: string;
  goal: NutritionGoal;
  totals: MacroTotals;
  entries: MealEntry[];
  workout_kcal: number;
  basal_kcal: number | null;
  workout_note: string | null;
  profile_complete: boolean;
  include_workout_calories_in_target: boolean;
  displayed_calories_target: number;
};

export type BodyProfileInput = {
  sex: "male" | "female";
  age_years: number;
  height_cm: number;
};

export type CreateFoodEntryInput = {
  food_id: number;
  occurred_on: string;
  meal_slot: MealSlot;
  quantity: number;
};

export type CreateQuickEntryInput = {
  occurred_on: string;
  meal_slot: MealSlot;
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export type UpdateEntryInput = {
  meal_slot?: MealSlot;
  name?: string;
  quantity?: number;
  calories?: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
};

export function scaleFoodPreview(
  food: Pick<Food, "serving_size" | "calories" | "protein_g" | "carbs_g" | "fat_g">,
  quantity: number,
): MacroTotals {
  const ratio = food.serving_size > 0 && quantity > 0 ? quantity / food.serving_size : 0;
  return {
    calories: Math.round(food.calories * ratio * 10) / 10,
    protein_g: Math.round(food.protein_g * ratio * 10) / 10,
    carbs_g: Math.round(food.carbs_g * ratio * 10) / 10,
    fat_g: Math.round(food.fat_g * ratio * 10) / 10,
  };
}

export function scaleEntryPreview(
  entry: Pick<MealEntry, "quantity" | "calories" | "protein_g" | "carbs_g" | "fat_g">,
  nextQuantity: number,
): MacroTotals {
  const ratio = entry.quantity > 0 && nextQuantity > 0 ? nextQuantity / entry.quantity : 0;
  return {
    calories: Math.round(entry.calories * ratio * 10) / 10,
    protein_g: Math.round(entry.protein_g * ratio * 10) / 10,
    carbs_g: Math.round(entry.carbs_g * ratio * 10) / 10,
    fat_g: Math.round(entry.fat_g * ratio * 10) / 10,
  };
}

export function portionPresetsForUnit(unit: string): number[] {
  return unit === "g" || unit === "ml" ? [50, 100, 150, 200] : [0.5, 1, 2, 3];
}
