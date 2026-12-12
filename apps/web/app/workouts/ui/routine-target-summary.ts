import { minutesFromSeconds } from "./duration-minutes";

type TargetSummary = {
  measure_kind: string;
  target_sets: number;
  target_reps?: number | null;
  target_weight?: number | null;
  target_duration_seconds?: number | null;
  target_intensity?: number | null;
};

export function routineTargetSummary(item: TargetSummary) {
  if (item.measure_kind === "intensity_duration") {
    const minutes = minutesFromSeconds(item.target_duration_seconds);
    const time = minutes != null ? `${minutes} min` : "time";
    const intensity = item.target_intensity != null ? ` · intensity ${item.target_intensity}` : "";
    return `${item.target_sets} × ${time}${intensity}`;
  }
  const load = item.target_weight != null ? ` · ${item.target_weight} kg` : "";
  return `${item.target_sets} × ${item.target_reps ?? "—"}${load}`;
}
