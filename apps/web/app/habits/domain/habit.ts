import { TASK_COLORS, type TaskColor } from "../../tasks/domain/task";

export const HABIT_COLORS = TASK_COLORS;
export type HabitColor = TaskColor;

/** 0 = Sunday … 6 = Saturday (Date#getDay / Ruby Date#wday). */
export const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

export type Habit = {
  id: number;
  title: string;
  description: string | null;
  color: HabitColor;
  schedule_days: Weekday[];
  archived: boolean;
  position: number;
  target_per_day: number;
  current_streak: number;
  best_streak: number;
  today_count: number;
  created_at: string;
  updated_at: string;
};

export type HabitInput = {
  title: string;
  description?: string;
  color?: HabitColor;
  schedule_days: Weekday[];
  archived?: boolean;
  target_per_day?: number;
};

export type HabitCheckIn = {
  id: number;
  habit_id: number;
  occurred_on: string;
  count: number;
  completed: boolean;
};
