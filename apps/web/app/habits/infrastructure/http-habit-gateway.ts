import type { AxiosInstance } from "axios";
import type { HabitGateway } from "../domain/habit-gateway";
import { localTodayIso, type Habit, type HabitCheckIn, type HabitInput } from "../domain/habit";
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
    const { data } = await this.http.get("/habits", { params: { archived, today: localTodayIso() } });
    return habitsDtoSchema.parse(data);
  }

  async create(input: HabitInput): Promise<Habit> {
    const { data } = await this.http.post("/habits", { habit: input }, { params: { today: localTodayIso() } });
    return habitDtoSchema.parse(data);
  }

  async update(id: number, input: HabitInput): Promise<Habit> {
    const { data } = await this.http.patch(`/habits/${id}`, { habit: input }, { params: { today: localTodayIso() } });
    return habitDtoSchema.parse(data);
  }

  async delete(id: number): Promise<void> {
    await this.http.delete(`/habits/${id}`);
  }

  async reorder(ids: number[]): Promise<Habit[]> {
    const { data } = await this.http.patch("/habits/reorder", { ids }, { params: { today: localTodayIso() } });
    return habitsDtoSchema.parse(data);
  }

  async setCheckIn(habitId: number, date: string, count: number): Promise<HabitCheckIn> {
    const { data } = await this.http.put(
      `/habits/${habitId}/check_ins/${date}`,
      { count },
      { params: { today: localTodayIso() } },
    );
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
      params: { today: localTodayIso(), ...(month ? { month } : {}) },
    });
    return habitStatsDtoSchema.parse(data);
  }

  async getTodayOverview(): Promise<HabitTodayOverview> {
    const { data } = await this.http.get("/habits/overview", { params: { today: localTodayIso() } });
    return habitTodayOverviewDtoSchema.parse(data);
  }
}
