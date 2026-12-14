import { z } from "zod";
import type { MacroTotals } from "../domain/nutrition";
import type { SavedMeal, SavedMealItem } from "../domain/saved-meal";

const macroTotalsDtoSchema: z.ZodType<MacroTotals> = z.object({
  calories: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
});

export const savedMealItemDtoSchema: z.ZodType<SavedMealItem> = z.object({
  id: z.number(),
  food_id: z.number().nullable(),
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
});

export const savedMealDtoSchema: z.ZodType<SavedMeal> = z.object({
  id: z.number(),
  name: z.string(),
  notes: z.string().nullable(),
  default_servings: z.number(),
  items: z.array(savedMealItemDtoSchema),
  totals: macroTotalsDtoSchema,
  per_serving: macroTotalsDtoSchema,
  created_at: z.string(),
  updated_at: z.string(),
});

export const savedMealsDtoSchema = z.array(savedMealDtoSchema);
