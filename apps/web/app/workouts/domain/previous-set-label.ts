import type { MeasureKind, PreviousSet } from "./workout";

const SECONDS_PER_MINUTE = 60;

export function formatPreviousSet(previous: PreviousSet | null, measureKind: MeasureKind): string {
  if (!previous) return "—";

  if (measureKind === "intensity_duration") {
    const minutes =
      previous.duration_seconds != null ? Math.round(previous.duration_seconds / SECONDS_PER_MINUTE) : null;
    if (previous.intensity == null && minutes == null) return "—";
    return `Int ${previous.intensity ?? "—"} · ${minutes ?? "—"} min`;
  }

  if (measureKind === "duration") {
    return previous.duration_seconds != null ? `${previous.duration_seconds} sec` : "—";
  }

  if (measureKind === "reps_only") {
    return previous.reps != null ? `${previous.reps} reps` : "—";
  }

  if (previous.weight == null && previous.reps == null) return "—";
  if (previous.weight == null) return `${previous.reps} reps`;
  return `${previous.weight} kg × ${previous.reps ?? "—"}`;
}
