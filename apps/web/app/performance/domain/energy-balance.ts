export const BIOLOGICAL_SEXES = ["male", "female"] as const;
export type BiologicalSex = (typeof BIOLOGICAL_SEXES)[number];

export type EnergyDay = {
  date: string;
  eaten_kcal: number;
  basal_kcal: number | null;
  workout_kcal: number | null;
  spent_kcal: number;
  balance_kcal: number;
  workout_note: string | null;
  calories_target: number;
  displayed_calories_target: number;
};

export type EnergyBalance = {
  from: string;
  to: string;
  include_workout_calories_in_target: boolean;
  profile_complete: boolean;
  notes: string[];
  days: EnergyDay[];
  eaten_kcal: number;
  spent_kcal: number;
  balance_kcal: number;
};

export type PerformanceSettings = {
  sex: BiologicalSex | null;
  age_years: number | null;
  height_cm: number | null;
  include_workout_calories_in_target: boolean;
  profile_complete: boolean;
};

export type PerformanceSettingsInput = {
  sex?: BiologicalSex | null;
  age_years?: number | null;
  height_cm?: number | null;
  include_workout_calories_in_target?: boolean;
};
