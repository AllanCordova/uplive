import type { EnergyBalance, PerformanceSettings, PerformanceSettingsInput } from "./energy-balance";
import type { SportMilestone, SportMilestoneInput, SportPractice } from "./sport-practice";
import type { StrengthProgress } from "./strength-progress";

export interface PerformanceGateway {
  getSettings(): Promise<PerformanceSettings>;
  updateSettings(input: PerformanceSettingsInput): Promise<PerformanceSettings>;
  getEnergyBalance(from: string, to: string, today: string): Promise<EnergyBalance>;
  getStrength(today: string): Promise<StrengthProgress>;
  getSports(): Promise<SportPractice>;
  createMilestone(input: SportMilestoneInput): Promise<SportMilestone>;
  completeMilestone(id: number, completedOn: string): Promise<SportMilestone>;
  deleteMilestone(id: number): Promise<void>;
}
