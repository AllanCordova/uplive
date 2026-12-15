import { z } from "zod";
import { SERVING_UNITS } from "./nutrition";

export const nutritionGoalInputSchema = z.object({
  calories_target: z.number().int().min(500, "Enter at least 500 kcal").max(15000),
  protein_target_g: z.number().min(0, "Cannot be negative").max(1000),
  carbs_target_g: z.number().min(0, "Cannot be negative").max(2000),
  fat_target_g: z.number().min(0, "Cannot be negative").max(500),
});

export const foodInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(140),
  brand: z.string().trim().max(100).optional().nullable(),
  serving_size: z.number().positive("Serving size must be greater than 0"),
  serving_unit: z.enum(SERVING_UNITS),
  calories: z.number().min(0, "Cannot be negative"),
  protein_g: z.number().min(0, "Cannot be negative"),
  carbs_g: z.number().min(0, "Cannot be negative"),
  fat_g: z.number().min(0, "Cannot be negative"),
});

export const quickAddEntrySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(140),
  calories: z.number().min(0, "Cannot be negative"),
  protein_g: z.number().min(0, "Cannot be negative"),
  carbs_g: z.number().min(0, "Cannot be negative"),
  fat_g: z.number().min(0, "Cannot be negative"),
});
