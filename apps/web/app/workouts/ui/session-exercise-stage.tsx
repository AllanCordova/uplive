import { Flex, Typography } from "antd";
import { formatIntensityLabel } from "../domain/intensity-levels";
import type { Exercise, PreviousPerformance, SessionExercise } from "../domain/workout";
import { SessionSetRow } from "./session-set-row";

type SessionExerciseStageProps = {
  exercise: SessionExercise;
  guide?: Exercise;
  disabled: boolean;
  onOpenExercise: (exerciseId: number) => void;
  onUpdateSet: (
    setId: number,
    input: {
      weight?: number | null;
      reps?: number | null;
      duration_seconds?: number | null;
      intensity?: number | null;
    },
  ) => Promise<unknown>;
};

function hint(previous: PreviousPerformance | null, measureKind: string) {
  if (!previous) {
    return measureKind === "intensity_duration"
      ? "No previous log yet. Use an intensity you can control."
      : "No previous log yet. Use a load you can control.";
  }
  if (measureKind === "intensity_duration") {
    const metric =
      previous.distance_km != null
        ? `${previous.distance_km} km`
        : `${previous.duration_seconds != null ? Math.round(previous.duration_seconds / 60) : "—"} min`;
    const intensity = formatIntensityLabel(previous.intensity);
    const nextIntensity = formatIntensityLabel(previous.suggested_intensity ?? previous.intensity);
    return `Last: ${intensity} · ${metric} · Next: ${nextIntensity} · ${metric}`;
  }
  if (measureKind === "duration") {
    return `Last: ${previous.duration_seconds ?? "—"} sec · Next: ${previous.duration_seconds ?? "—"} sec`;
  }
  const lastLoad =
    previous.weight != null ? `${previous.weight} kg × ${previous.reps ?? "—"}` : `${previous.reps ?? "—"} reps`;
  const nextLoad =
    previous.suggested_weight != null
      ? `${previous.suggested_weight} kg × ${previous.suggested_reps ?? "—"}`
      : `${previous.suggested_reps ?? previous.reps ?? "—"} reps`;
  return `Last: ${lastLoad} · Suggested next: ${nextLoad}`;
}

export function SessionExerciseStage({
  exercise,
  guide,
  disabled,
  onOpenExercise,
  onUpdateSet,
}: SessionExerciseStageProps) {
  const completedCount = exercise.sets.filter((set) => set.completed).length;

  return (
    <Flex vertical gap={16}>
      <button
        type="button"
        className="w-full"
        disabled={!exercise.exercise_id}
        onClick={() => exercise.exercise_id && onOpenExercise(exercise.exercise_id)}
      >
        {guide?.gif_url ? (
          <img
            src={guide.gif_url}
            alt={`${exercise.exercise_name} demonstration`}
            className="mx-auto max-h-56 w-full rounded-2xl border border-slate-200/60 bg-slate-50 object-contain sm:max-h-80"
          />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-2xl border border-slate-200/60 bg-slate-50 text-sm text-slate-400 sm:h-56">
            No demo GIF for this exercise yet.
          </div>
        )}
      </button>
      <div>
        <Flex align="baseline" justify="space-between" gap={12} wrap>
          <Typography.Title level={2} className="!mb-1 !text-xl sm:!text-2xl">
            {exercise.exercise_name}
          </Typography.Title>
          <Typography.Text type="secondary" className="tabular-nums">
            {completedCount}/{exercise.sets.length} sets done
          </Typography.Text>
        </Flex>
        <Typography.Paragraph type="secondary" className="!mb-0 !text-sm sm:!text-base">
          {hint(exercise.previous, exercise.measure_kind)}
        </Typography.Paragraph>
      </div>
      <Flex vertical gap={10}>
        {exercise.sets.map((set, index) => (
          <SessionSetRow
            key={set.id}
            index={index}
            set={set}
            measureKind={exercise.measure_kind}
            supportsDistance={exercise.supports_distance}
            disabled={disabled}
            onChange={(input) => onUpdateSet(set.id, input)}
          />
        ))}
      </Flex>
    </Flex>
  );
}
