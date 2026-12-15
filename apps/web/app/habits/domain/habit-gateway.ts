import type { Habit, HabitCheckIn, HabitInput } from "./habit";
import type { HabitStats, HabitTodayOverview } from "./habit-stats";

export interface HabitGateway {
  list(archived?: boolean): Promise<Habit[]>;
  create(input: HabitInput): Promise<Habit>;
  update(id: number, input: HabitInput): Promise<Habit>;
  delete(id: number): Promise<void>;
  reorder(ids: number[]): Promise<Habit[]>;
  setCheckIn(habitId: number, date: string, count: number): Promise<HabitCheckIn>;
  listCheckIns(habitId: number, from: string, to: string): Promise<HabitCheckIn[]>;
  getStats(habitId: number, month?: string): Promise<HabitStats>;
  getTodayOverview(): Promise<HabitTodayOverview>;
}
