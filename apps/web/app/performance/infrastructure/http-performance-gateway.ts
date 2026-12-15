import type { AxiosInstance } from "axios";
import type { PerformanceSettingsInput } from "../domain/energy-balance";
import type { PerformanceGateway } from "../domain/performance-gateway";
import { energyBalanceDtoSchema, performanceSettingsDtoSchema, strengthProgressDtoSchema } from "./performance-dto-schema";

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
}
