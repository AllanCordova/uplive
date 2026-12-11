import type { AxiosInstance } from "axios";
import type { HabitGateway } from "../domain/habit-gateway";
import type { Habit, HabitCheckIn, HabitInput } from "../domain/habit";
import type { HabitStats, HabitTodayOverview } from "../domain/habit-stats";
import {
  habitCheckInDtoSchema,
  habitCheckInsDtoSchema,
  habitDtoSchema,
  habitsDtoSchema,
} from "./habit-dto-schema";
import { habitStatsDtoSchema, habitTodayOverviewDtoSchema } from "./habit-stats-dto-schema";

export class HttpHabitGateway implements HabitGateway {
  constructor(private readonly http: AxiosInstance) {}

  async list(archived = false): Promise<Habit[]> {
    const { data } = await this.http.get("/habits", { params: { archived } });
    return habitsDtoSchema.parse(data);
  }

  async create(input: HabitInput): Promise<Habit> {
    const { data } = await this.http.post("/habits", { habit: input });
    return habitDtoSchema.parse(data);
  }

  async update(id: number, input: HabitInput): Promise<Habit> {
    const { data } = await this.http.patch(`/habits/${id}`, { habit: input });
    return habitDtoSchema.parse(data);
  }

  async delete(id: number): Promise<void> {
    await this.http.delete(`/habits/${id}`);
  }

  async reorder(ids: number[]): Promise<Habit[]> {
    const { data } = await this.http.patch("/habits/reorder", { ids });
    return habitsDtoSchema.parse(data);
  }

  async setCheckIn(habitId: number, date: string, count: number): Promise<HabitCheckIn> {
    const { data } = await this.http.put(`/habits/${habitId}/check_ins/${date}`, { count });
    return habitCheckInDtoSchema.parse(data);
  }

  async listCheckIns(habitId: number, from: string, to: string): Promise<HabitCheckIn[]> {
    const { data } = await this.http.get(`/habits/${habitId}/check_ins`, {
      params: { from, to },
    });
    return habitCheckInsDtoSchema.parse(data);
  }

  async getStats(habitId: number, month?: string): Promise<HabitStats> {
    const { data } = await this.http.get(`/habits/${habitId}/stats`, {
      params: month ? { month } : undefined,
    });
    return habitStatsDtoSchema.parse(data);
  }

  async getTodayOverview(): Promise<HabitTodayOverview> {
    const { data } = await this.http.get("/habits/overview");
    return habitTodayOverviewDtoSchema.parse(data);
  }
}
