import type { EnergyBalance, PerformanceSettings, PerformanceSettingsInput } from "./energy-balance";

export interface PerformanceGateway {
  getSettings(): Promise<PerformanceSettings>;
  updateSettings(input: PerformanceSettingsInput): Promise<PerformanceSettings>;
  getEnergyBalance(from: string, to: string, today: string): Promise<EnergyBalance>;
}
