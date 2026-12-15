import { z } from "zod";
import type { HabitStats, HabitTodayOverview } from "../domain/habit-stats";
import { HABIT_DAY_STATUSES } from "../domain/habit-stats";

export const habitStatsDtoSchema: z.ZodType<HabitStats> = z.object({
  habit_id: z.number(),
  month: z.string(),
  days: z.array(
    z.object({
      date: z.string(),
      status: z.enum(HABIT_DAY_STATUSES),
      scheduled: z.boolean(),
    }),
  ),
  completion_rate_7d: z.number(),
  completion_rate_30d: z.number(),
  current_streak: z.number(),
  best_streak: z.number(),
});

export const habitTodayOverviewDtoSchema: z.ZodType<HabitTodayOverview> = z.object({
  due_today: z.number(),
  completed_today: z.number(),
  habits: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      today_count: z.number(),
      target_per_day: z.number(),
      current_streak: z.number(),
      completed_today: z.boolean(),
    }),
  ),
});
