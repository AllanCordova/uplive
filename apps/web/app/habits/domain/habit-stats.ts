export const HABIT_DAY_STATUSES = [
  "completed",
  "missed",
  "skipped",
  "pending",
  "upcoming",
] as const;

export type HabitDayStatus = (typeof HABIT_DAY_STATUSES)[number];

export type HabitHistoryDay = {
  date: string;
  status: HabitDayStatus;
  scheduled: boolean;
};

export type HabitStats = {
  habit_id: number;
  month: string;
  days: HabitHistoryDay[];
  completion_rate_7d: number;
  completion_rate_30d: number;
  current_streak: number;
  best_streak: number;
};

export type HabitTodayOverview = {
  due_today: number;
  completed_today: number;
  habits: Array<{
    id: number;
    title: string;
    today_count: number;
    target_per_day: number;
    current_streak: number;
    completed_today: boolean;
  }>;
};
