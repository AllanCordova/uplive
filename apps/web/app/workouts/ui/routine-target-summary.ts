import { formatIntensityLabel } from "../domain/intensity-levels";
import { minutesFromSeconds } from "./duration-minutes";

type TargetSummary = {
  measure_kind: string;
  target_sets: number;
  target_reps?: number | null;
  target_weight?: number | null;
  target_duration_seconds?: number | null;
  target_distance_km?: number | null;
  target_intensity?: number | null;
};

export function routineTargetSummary(item: TargetSummary) {
  if (item.measure_kind === "intensity_duration") {
    const metric =
      item.target_distance_km != null
        ? `${item.target_distance_km} km`
        : (() => {
            const minutes = minutesFromSeconds(item.target_duration_seconds);
            return minutes != null ? `${minutes} min` : "time";
          })();
    const intensity =
      item.target_intensity != null ? ` · ${formatIntensityLabel(item.target_intensity)}` : "";
    return `${item.target_sets} × ${metric}${intensity}`;
  }
  if (item.measure_kind === "duration") {
    const seconds = item.target_duration_seconds != null ? `${item.target_duration_seconds} sec` : "time";
    return `${item.target_sets} × ${seconds}`;
  }
  const load = item.target_weight != null ? ` · ${item.target_weight} kg` : "";
  return `${item.target_sets} × ${item.target_reps ?? "—"}${load}`;
}
