import { TASK_COLORS, type TaskColor } from "../../tasks/domain/task";

export const HABIT_COLORS = TASK_COLORS;
export type HabitColor = TaskColor;

export const HABIT_CATEGORIES = [
  "general",
  "health",
  "fitness",
  "mind",
  "learning",
  "home",
  "productivity",
] as const;
export type HabitCategory = (typeof HABIT_CATEGORIES)[number];

export const HABIT_CATEGORY_LABELS: Record<HabitCategory, string> = {
  general: "General",
  health: "Health",
  fitness: "Fitness",
  mind: "Mind",
  learning: "Learning",
  home: "Home",
  productivity: "Productivity",
};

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

export function localTodayIso(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function scheduleLabel(days: Weekday[]) {
  if (days.length === 7) return "Every day";
  if (days.length === 5 && [1, 2, 3, 4, 5].every((day) => days.includes(day as Weekday))) {
    return "Weekdays";
  }
  return days.map((day) => WEEKDAY_LABELS[day]).join(", ");
}

export type Habit = {
  id: number;
  title: string;
  description: string | null;
  color: HabitColor;
  category: HabitCategory;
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
  category?: HabitCategory;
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
