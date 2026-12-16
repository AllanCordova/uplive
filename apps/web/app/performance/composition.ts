import { api } from "../lib/api-client";
import type { PerformanceSettingsInput } from "./domain/energy-balance";
import type { PerformanceGateway } from "./domain/performance-gateway";
import type { SportMilestoneInput } from "./domain/sport-practice";
import { HttpPerformanceGateway } from "./infrastructure/http-performance-gateway";

export type PerformanceServices = {
  getSettings: () => ReturnType<PerformanceGateway["getSettings"]>;
  updateSettings: (input: PerformanceSettingsInput) => ReturnType<PerformanceGateway["updateSettings"]>;
  getEnergyBalance: (from: string, to: string, today: string) => ReturnType<PerformanceGateway["getEnergyBalance"]>;
  getStrength: (today: string) => ReturnType<PerformanceGateway["getStrength"]>;
  getSports: () => ReturnType<PerformanceGateway["getSports"]>;
  createMilestone: (input: SportMilestoneInput) => ReturnType<PerformanceGateway["createMilestone"]>;
  completeMilestone: (id: number, completedOn: string) => ReturnType<PerformanceGateway["completeMilestone"]>;
  deleteMilestone: (id: number) => ReturnType<PerformanceGateway["deleteMilestone"]>;
};

export function createPerformanceServices(
  gateway: PerformanceGateway = new HttpPerformanceGateway(api),
): PerformanceServices {
  return {
    getSettings: () => gateway.getSettings(),
    updateSettings: (input) => gateway.updateSettings(input),
    getEnergyBalance: (from, to, today) => gateway.getEnergyBalance(from, to, today),
    getStrength: (today) => gateway.getStrength(today),
    getSports: () => gateway.getSports(),
    createMilestone: (input) => gateway.createMilestone(input),
    completeMilestone: (id, completedOn) => gateway.completeMilestone(id, completedOn),
    deleteMilestone: (id) => gateway.deleteMilestone(id),
  };
}

export const performanceServices = createPerformanceServices();
