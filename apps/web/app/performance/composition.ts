import { api } from "../lib/api-client";
import type { PerformanceSettingsInput } from "./domain/energy-balance";
import type { PerformanceGateway } from "./domain/performance-gateway";
import { HttpPerformanceGateway } from "./infrastructure/http-performance-gateway";

export type PerformanceServices = {
  getSettings: () => ReturnType<PerformanceGateway["getSettings"]>;
  updateSettings: (input: PerformanceSettingsInput) => ReturnType<PerformanceGateway["updateSettings"]>;
  getEnergyBalance: (from: string, to: string, today: string) => ReturnType<PerformanceGateway["getEnergyBalance"]>;
  getStrength: (today: string) => ReturnType<PerformanceGateway["getStrength"]>;
};

export function createPerformanceServices(
  gateway: PerformanceGateway = new HttpPerformanceGateway(api),
): PerformanceServices {
  return {
    getSettings: () => gateway.getSettings(),
    updateSettings: (input) => gateway.updateSettings(input),
    getEnergyBalance: (from, to, today) => gateway.getEnergyBalance(from, to, today),
    getStrength: (today) => gateway.getStrength(today),
  };
}

export const performanceServices = createPerformanceServices();
