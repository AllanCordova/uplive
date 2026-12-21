import { InputNumber } from "antd";
import type { ExerciseDraft } from "./routine-draft";
import { DecimalField } from "./decimal-field";
import { minutesFromSeconds, secondsFromMinutes } from "./duration-minutes";
import { IntensitySelect } from "./intensity-select";

type RoutineDraftFieldsProps = {
  draft: ExerciseDraft;
  onChange: (draft: ExerciseDraft) => void;
};

function TargetNumber({
  label,
  ariaLabel,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  ariaLabel: string;
  value: number | null | undefined;
  min: number;
  max: number;
  onChange: (value: number | null) => void;
}) {
  return (
    <label className="flex min-w-[4.25rem] flex-1 flex-col gap-0.5 text-[11px] text-slate-500">
      {label}
      <InputNumber
        size="small"
        className="w-full"
        style={{ width: "100%" }}
        min={min}
        max={max}
        value={value ?? undefined}
        aria-label={ariaLabel}
        onChange={onChange}
      />
    </label>
  );
}

export function RoutineDraftFields({ draft, onChange }: RoutineDraftFieldsProps) {
  function patch(partial: Partial<ExerciseDraft>) {
    onChange({ ...draft, ...partial });
  }

  const usesReps = draft.measure_kind === "weight_reps" || draft.measure_kind === "reps_only";
  const usesDistance = draft.measure_kind === "intensity_duration" && draft.target_distance_km != null;

  return (
    <div className="flex flex-wrap items-end gap-2" onPointerDown={(event) => event.stopPropagation()}>
      <TargetNumber
        label="Sets"
        ariaLabel={`Sets for ${draft.name}`}
        value={draft.target_sets}
        min={1}
        max={20}
        onChange={(value) => patch({ target_sets: value ?? 1 })}
      />
      {usesReps ? (
        <TargetNumber
          label="Reps"
          ariaLabel={`Reps for ${draft.name}`}
          value={draft.target_reps}
          min={1}
          max={100}
          onChange={(value) => patch({ target_reps: value })}
        />
      ) : null}
      {draft.measure_kind === "weight_reps" ? (
        <label className="flex min-w-[4.25rem] flex-1 flex-col gap-0.5 text-[11px] text-slate-500">
          kg
          <DecimalField
            size="small"
            className="w-full"
            value={draft.target_weight ?? null}
            placeholder="kg"
            ariaLabel={`Kilograms for ${draft.name}`}
            onCommit={(value) => patch({ target_weight: value })}
          />
        </label>
      ) : null}
      {draft.measure_kind === "duration" ? (
        <TargetNumber
          label="Sec"
          ariaLabel={`Seconds for ${draft.name}`}
          value={draft.target_duration_seconds}
          min={1}
          max={3600}
          onChange={(value) => patch({ target_duration_seconds: value })}
        />
      ) : null}
      {draft.measure_kind === "intensity_duration" ? (
        <>
          {usesDistance ? (
            <label className="flex min-w-[4.25rem] flex-1 flex-col gap-0.5 text-[11px] text-slate-500">
              km
              <DecimalField
                size="small"
                className="w-full"
                value={draft.target_distance_km ?? null}
                min={0.01}
                placeholder="km"
                ariaLabel={`Kilometers for ${draft.name}`}
                onCommit={(value) => patch({ target_distance_km: value, target_duration_seconds: null })}
              />
            </label>
          ) : (
            <TargetNumber
              label="Min"
              ariaLabel={`Minutes for ${draft.name}`}
              value={minutesFromSeconds(draft.target_duration_seconds)}
              min={1}
              max={300}
              onChange={(value) => patch({ target_duration_seconds: secondsFromMinutes(value), target_distance_km: null })}
            />
          )}
          <IntensitySelect
            size="small"
            value={draft.target_intensity}
            ariaLabel={`Intensity for ${draft.name}`}
            className="min-w-[8.5rem] flex-1"
            onChange={(value) => patch({ target_intensity: value })}
          />
        </>
      ) : null}
    </div>
  );
}
