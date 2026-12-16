import type { AxiosInstance } from "axios";
import type { PerformanceSettingsInput } from "../domain/energy-balance";
import type { PerformanceGateway } from "../domain/performance-gateway";
import { energyBalanceDtoSchema, performanceSettingsDtoSchema, sportMilestoneDtoSchema, sportPracticeDtoSchema, strengthProgressDtoSchema } from "./performance-dto-schema";

export class HttpPerformanceGateway implements PerformanceGateway {
  constructor(private readonly client: AxiosInstance) {}

  async getSettings() {
    const { data } = await this.client.get("/performance/settings");
    return performanceSettingsDtoSchema.parse(data);
  }

  async updateSettings(input: PerformanceSettingsInput) {
    const { data } = await this.client.patch("/performance/settings", { settings: input });
    return performanceSettingsDtoSchema.parse(data);
  }

  async getEnergyBalance(from: string, to: string, today: string) {
    const { data } = await this.client.get("/performance/energy_balance", { params: { from, to, today } });
    return energyBalanceDtoSchema.parse(data);
  }

  async getStrength(today: string) {
    const { data } = await this.client.get("/performance/strength", { params: { today } });
    return strengthProgressDtoSchema.parse(data);
  }

  async getSports() {
    const { data } = await this.client.get("/performance/sports");
    return sportPracticeDtoSchema.parse(data);
  }

  async createMilestone(input: Parameters<PerformanceGateway["createMilestone"]>[0]) {
    const { data } = await this.client.post("/performance/milestones", { milestone: input });
    return sportMilestoneDtoSchema.parse(data);
  }

  async completeMilestone(id: number, completedOn: string) {
    const { data } = await this.client.patch(`/performance/milestones/${id}`, { completed_on: completedOn });
    return sportMilestoneDtoSchema.parse(data);
  }

  async deleteMilestone(id: number) {
    await this.client.delete(`/performance/milestones/${id}`);
  }
}
