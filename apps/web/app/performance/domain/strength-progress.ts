export const MUSCLE_REGIONS = ["chest", "back", "shoulders", "arms", "legs", "core"] as const;

export type MuscleRegion = (typeof MUSCLE_REGIONS)[number];
export type StimulusLevel = "neutral" | "low" | "mid" | "high";

export type StrengthDay = {
  date: string;
  volume_load: number;
  progression_hits: number;
  protein_met: boolean;
  score: number;
};

export type StrengthProgress = {
  from: string;
  to: string;
  score: number;
  volume_load: number;
  progression_hits: number;
  protein_bonus_days: number;
  days: StrengthDay[];
  muscles: Record<MuscleRegion, StimulusLevel>;
  muscle_sets: Record<MuscleRegion, number>;
};
