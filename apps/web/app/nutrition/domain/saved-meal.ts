import { z } from "zod";
import { MEAL_SLOT_LABELS, type MacroTotals, type MealEntry, type MealSlot } from "./nutrition";

export type SavedMealItem = {
  id: number;
  food_id: number | null;
  name: string;
  image_url: string | null;
  quantity: number;
  unit: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  position: number;
};

export type SavedMeal = {
  id: number;
  name: string;
  notes: string | null;
  default_servings: number;
  items: SavedMealItem[];
  totals: MacroTotals;
  per_serving: MacroTotals;
  created_at: string;
  updated_at: string;
};

export type SavedMealItemInput = {
  food_id?: number | null;
  name?: string;
  quantity: number;
  unit?: string;
  calories?: number;
  protein_g?: number;
  carbs_g?: number;
  fat_g?: number;
};

export type SavedMealInput = {
  name: string;
  notes?: string | null;
  default_servings: number;
  items: SavedMealItemInput[];
};

export type LogSavedMealInput = {
  occurred_on: string;
  meal_slot: MealSlot;
  servings: number;
};

export const SERVING_MULTIPLIERS = [0.5, 1, 1.5, 2] as const;

export const savedMealInputSchema = z.object({
  name: z.string().trim().min(1, "Enter a meal name").max(120, "Name is too long"),
  notes: z.string().trim().max(400).optional().nullable(),
  default_servings: z.number().positive("Default servings must be greater than 0"),
  items: z
    .array(
      z.object({
        food_id: z.number().int().positive().nullable().optional(),
        name: z.string().trim().min(1).optional(),
        quantity: z.number().positive("Quantity must be greater than 0"),
        unit: z.string().trim().min(1).optional(),
        calories: z.number().min(0).optional(),
        protein_g: z.number().min(0).optional(),
        carbs_g: z.number().min(0).optional(),
        fat_g: z.number().min(0).optional(),
      }),
    )
    .min(1, "Add at least one ingredient"),
});

export function scaleSavedMealPreview(meal: Pick<SavedMeal, "per_serving">, servings: number): MacroTotals {
  const factor = servings > 0 ? servings : 0;
  return {
    calories: Math.round(meal.per_serving.calories * factor * 10) / 10,
    protein_g: Math.round(meal.per_serving.protein_g * factor * 10) / 10,
    carbs_g: Math.round(meal.per_serving.carbs_g * factor * 10) / 10,
    fat_g: Math.round(meal.per_serving.fat_g * factor * 10) / 10,
  };
}

export function savedMealDraftFromEntries(slot: MealSlot, entries: MealEntry[]): SavedMealInput {
  return {
    name: `Standard ${MEAL_SLOT_LABELS[slot].toLowerCase()}`,
    notes: null,
    default_servings: 1,
    items: entries.map((entry) => ({
      food_id: entry.food_id,
      name: entry.name,
      quantity: entry.quantity,
      unit: entry.unit,
      calories: entry.calories,
      protein_g: entry.protein_g,
      carbs_g: entry.carbs_g,
      fat_g: entry.fat_g,
    })),
  };
}
