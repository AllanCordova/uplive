import { z } from "zod";
import type { Habit, HabitCheckIn } from "../domain/habit";
import { HABIT_CATEGORIES, HABIT_COLORS } from "../domain/habit";
import { weekdaySchema } from "../domain/weekday-schema";

export const habitDtoSchema: z.ZodType<Habit> = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  color: z.enum(HABIT_COLORS),
  category: z.enum(HABIT_CATEGORIES),
  schedule_days: z.array(weekdaySchema),
  archived: z.boolean(),
  position: z.number(),
  target_per_day: z.number(),
  current_streak: z.number(),
  best_streak: z.number(),
  today_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const habitsDtoSchema = z.array(habitDtoSchema);

export const habitCheckInDtoSchema: z.ZodType<HabitCheckIn> = z.object({
  id: z.number(),
  habit_id: z.number(),
  occurred_on: z.string(),
  count: z.number(),
  completed: z.boolean(),
});

export const habitCheckInsDtoSchema = z.array(habitCheckInDtoSchema);
