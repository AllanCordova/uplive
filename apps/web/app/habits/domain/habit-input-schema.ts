import { z } from "zod";
import type { HabitInput } from "./habit";
import { HABIT_CATEGORIES, HABIT_COLORS } from "./habit";
import { weekdaySchema } from "./weekday-schema";

export const habitInputSchema: z.ZodType<HabitInput> = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer")
    .optional()
    .transform((value) => (value ? value : undefined)),
  color: z.enum(HABIT_COLORS).optional(),
  category: z.enum(HABIT_CATEGORIES).optional(),
  schedule_days: z.array(weekdaySchema).min(1, "Pick at least one day"),
  archived: z.boolean().optional(),
  target_per_day: z.number().int().min(1).max(50).optional(),
});
