import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, InputNumber, Segmented, Tag, Typography } from "antd";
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
  onCreateCustomExercise: () => void;
};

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
  onCreateCustomExercise,
}: RoutineAddBarProps) {
  const selected = Boolean(picked);

  return (
    <div
      className={
        selected
          ? "rounded-xl border border-[#8a6232] bg-[#f6efe2]/80 px-3 py-3 ring-2 ring-[#8a6232]/20 transition-[background-color,border-color,box-shadow,opacity] duration-150"
          : "rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-3 transition-[background-color,border-color,box-shadow,opacity] duration-150"
      }
    >
      <Flex align="center" justify="space-between" gap={8} wrap className="mb-2.5">
        <Flex align="center" gap={8} wrap>
          <Typography.Text strong>{picked?.name ?? "Select an activity above"}</Typography.Text>
          {selected ? (
            <Tag color="blue" className="!m-0">
              Adjust targets before adding
            </Tag>
          ) : null}
        </Flex>
        <Button icon={<PlusOutlined />} htmlType="button" onClick={onCreateCustomExercise}>
          Create custom exercise
        </Button>
      </Flex>

      <Flex align="center" justify="space-between" gap={10} wrap>
        <div
          data-testid="routine-target-fields"
          data-highlighted={selected ? "true" : "false"}
          className={
            selected
              ? "rounded-lg border border-[#8a6232]/45 bg-white px-2.5 py-2 shadow-xs ring-2 ring-[#8a6232]/15 transition-[background-color,border-color,box-shadow,opacity] duration-150"
              : "rounded-lg border border-transparent px-1 py-1 opacity-60 transition-[background-color,border-color,box-shadow,opacity] duration-150"
          }
        >
          <Flex gap={8} wrap align="center">
            <InputNumber
              min={1}
              max={20}
              value={sets}
              addonBefore="Sets"
              onChange={(value) => onSets(value ?? 1)}
            />
            {measureKind === "intensity_duration" ? (
              <>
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
                  <div className="w-28">
                    <DecimalField value={distanceKm} min={0.01} placeholder="km" onCommit={onDistanceKm} />
                  </div>
                ) : (
                  <InputNumber
                    min={1}
                    max={300}
                    value={minutes ?? undefined}
                    addonBefore="Min"
                    onChange={onMinutes}
                  />
                )}
                <IntensitySelect
                  value={intensity}
                  onChange={onIntensity}
                  className="min-w-[9.5rem]"
                />
              </>
            ) : measureKind === "duration" ? (
              <InputNumber
                min={1}
                max={3600}
                value={durationSeconds ?? undefined}
                addonBefore="Sec"
                onChange={onDurationSeconds}
              />
            ) : (
              <>
                <InputNumber
                  min={1}
                  max={100}
                  value={reps ?? undefined}
                  addonBefore="Reps"
                  onChange={onReps}
                />
                {measureKind === "weight_reps" ? (
                  <div className="w-28">
                    <DecimalField value={weight} placeholder="kg" onCommit={onWeight} />
                  </div>
                ) : null}
              </>
            )}
          </Flex>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          htmlType="button"
          className="w-full sm:w-auto"
          disabled={!selected}
          onClick={onAdd}
        >
          Add
        </Button>
      </Flex>
    </div>
  );
}
