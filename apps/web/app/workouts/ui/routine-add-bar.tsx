import { CloseOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Flex, InputNumber, Segmented, Tag, Typography } from "antd";
import type { ReactNode } from "react";
import type { Exercise, MeasureKind } from "../domain/workout";
import { DecimalField } from "./decimal-field";
import { IntensitySelect } from "./intensity-select";

export type CardioMetricMode = "time" | "distance";

type RoutineAddBarProps = {
  picked?: Exercise;
  measureKind: MeasureKind;
  supportsDistance: boolean;
  cardioMode: CardioMetricMode;
  sets: number;
  reps: number | null;
  weight: number | null;
  durationSeconds: number | null;
  minutes: number | null;
  distanceKm: number | null;
  intensity: number | null;
  onCardioMode: (mode: CardioMetricMode) => void;
  onSets: (value: number) => void;
  onReps: (value: number | null) => void;
  onWeight: (value: number | null) => void;
  onDurationSeconds: (value: number | null) => void;
  onMinutes: (value: number | null) => void;
  onDistanceKm: (value: number | null) => void;
  onIntensity: (value: number | null) => void;
  onAdd: () => void;
  onClear?: () => void;
};

function FieldLabel({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-0.5 text-[11px] font-medium text-slate-500 ${className}`}>
      {label}
      {children}
    </label>
  );
}

export function RoutineAddBar({
  picked,
  measureKind,
  supportsDistance,
  cardioMode,
  sets,
  reps,
  weight,
  durationSeconds,
  minutes,
  distanceKm,
  intensity,
  onCardioMode,
  onSets,
  onReps,
  onWeight,
  onDurationSeconds,
  onMinutes,
  onDistanceKm,
  onIntensity,
  onAdd,
  onClear,
}: RoutineAddBarProps) {
  const selected = Boolean(picked);
  const setsInput = (
    <InputNumber min={1} max={20} value={sets} className="!w-full" onChange={(v) => onSets(v ?? 1)} />
  );

  return (
    <div
      className={
        selected
          ? "rounded-xl border border-[#8a6232] bg-[#f6efe2]/90 px-3 py-2.5 ring-2 ring-[#8a6232]/20 transition-[background-color,border-color,box-shadow,opacity] duration-150"
          : "rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2.5 transition-[background-color,border-color,box-shadow,opacity] duration-150"
      }
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <Flex align="center" gap={8} wrap className="min-w-0 flex-1">
          <Typography.Text strong className="min-w-0 truncate">
            {picked?.name ?? "Select an activity above"}
          </Typography.Text>
          {selected ? (
            <Tag color="blue" className="!m-0">
              Adjust targets before adding
            </Tag>
          ) : null}
        </Flex>
        {selected && onClear ? (
          <Button type="text" size="small" icon={<CloseOutlined />} aria-label="Clear selection" onClick={onClear} />
        ) : null}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
        <div
          data-testid="routine-target-fields"
          data-highlighted={selected ? "true" : "false"}
          className={
            selected
              ? "flex-1 rounded-lg border border-[#8a6232]/45 bg-white px-2.5 py-2 shadow-xs ring-2 ring-[#8a6232]/15 transition-[background-color,border-color,box-shadow,opacity] duration-150"
              : "flex-1 rounded-lg border border-transparent px-1 py-1 opacity-60 transition-[background-color,border-color,box-shadow,opacity] duration-150"
          }
        >
          {measureKind === "intensity_duration" ? (
            <div className="flex flex-wrap items-end gap-2">
              <FieldLabel label="Sets" className="w-16">{setsInput}</FieldLabel>
              {supportsDistance ? (
                <Segmented
                  size="small"
                  orientation="vertical"
                  value={cardioMode}
                  onChange={(value) => onCardioMode(value as CardioMetricMode)}
                  options={[
                    { value: "time", label: "Time" },
                    { value: "distance", label: "Distance" },
                  ]}
                />
              ) : null}
              {supportsDistance && cardioMode === "distance" ? (
                <FieldLabel label="km" className="w-20">
                  <DecimalField value={distanceKm} min={0.01} placeholder="km" onCommit={onDistanceKm} />
                </FieldLabel>
              ) : (
                <FieldLabel label="Min" className="w-20">
                  <InputNumber min={1} max={300} value={minutes ?? undefined} className="!w-full" onChange={onMinutes} />
                </FieldLabel>
              )}
              <FieldLabel label="Effort" className="min-w-[8.5rem] flex-1">
                <IntensitySelect value={intensity} onChange={onIntensity} className="w-full" />
              </FieldLabel>
            </div>
          ) : measureKind === "duration" ? (
            <div className="grid grid-cols-2 gap-2">
              <FieldLabel label="Sets">{setsInput}</FieldLabel>
              <FieldLabel label="Sec">
                <InputNumber min={1} max={3600} value={durationSeconds ?? undefined} className="!w-full" onChange={onDurationSeconds} />
              </FieldLabel>
            </div>
          ) : (
            <div className={measureKind === "weight_reps" ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}>
              <FieldLabel label="Sets">{setsInput}</FieldLabel>
              <FieldLabel label="Reps">
                <InputNumber min={1} max={100} value={reps ?? undefined} className="!w-full" onChange={onReps} />
              </FieldLabel>
              {measureKind === "weight_reps" ? (
                <FieldLabel label="kg">
                  <DecimalField value={weight} placeholder="kg" onCommit={onWeight} />
                </FieldLabel>
              ) : null}
            </div>
          )}
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          htmlType="button"
          className="w-full shrink-0 sm:w-auto"
          disabled={!selected}
          onClick={onAdd}
        >
          Add
        </Button>
      </div>
    </div>
  );
}
