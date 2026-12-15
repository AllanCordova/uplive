import { api } from "../lib/api-client";
import type { HabitGateway } from "./domain/habit-gateway";
import type { Habit, HabitCheckIn, HabitInput } from "./domain/habit";
import type { HabitStats, HabitTodayOverview } from "./domain/habit-stats";
import { HttpHabitGateway } from "./infrastructure/http-habit-gateway";

export type HabitServices = {
  listHabits: (archived?: boolean) => Promise<Habit[]>;
  createHabit: (input: HabitInput) => Promise<Habit>;
  updateHabit: (id: number, input: HabitInput) => Promise<Habit>;
  deleteHabit: (id: number) => Promise<void>;
  setCheckIn: (habitId: number, date: string, count: number) => Promise<HabitCheckIn>;
  getStats: (habitId: number, month?: string) => Promise<HabitStats>;
  getTodayOverview: () => Promise<HabitTodayOverview>;
};

export function createHabitServices(
  gateway: HabitGateway = new HttpHabitGateway(api),
): HabitServices {
  return {
    listHabits: (archived) => gateway.list(archived),
    createHabit: (input) => gateway.create(input),
    updateHabit: (id, input) => gateway.update(id, input),
    deleteHabit: (id) => gateway.delete(id),
    setCheckIn: (habitId, date, count) => gateway.setCheckIn(habitId, date, count),
    getStats: (habitId, month) => gateway.getStats(habitId, month),
    getTodayOverview: () => gateway.getTodayOverview(),
  };
}

export const habitServices = createHabitServices();
