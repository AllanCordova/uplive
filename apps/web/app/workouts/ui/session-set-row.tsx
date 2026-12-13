import { CheckCircleFilled } from "@ant-design/icons";
import { Flex, Segmented, Typography } from "antd";
import { useState } from "react";
import { formatPreviousSet } from "../domain/previous-set-label";
import type { MeasureKind, SessionSet } from "../domain/workout";
import { DecimalField } from "./decimal-field";
import { minutesFromSeconds, secondsFromMinutes } from "./duration-minutes";
import { IntensitySelect } from "./intensity-select";
import type { CardioMetricMode } from "./routine-add-bar";

type SessionSetRowProps = {
  index: number;
  set: SessionSet;
  measureKind: MeasureKind;
  supportsDistance?: boolean;
  disabled: boolean;
  onChange: (input: {
    weight?: number | null;
    reps?: number | null;
    duration_seconds?: number | null;
    distance_km?: number | null;
    intensity?: number | null;
  }) => void | Promise<unknown>;
};

export function SessionSetRow({
  index,
  set,
  measureKind,
  supportsDistance = false,
  disabled,
  onChange,
}: SessionSetRowProps) {
  const previousLabel = formatPreviousSet(set.previous, measureKind);
  const [cardioMode, setCardioMode] = useState<CardioMetricMode>(() =>
    set.distance_km != null || (set.duration_seconds == null && set.previous?.distance_km != null)
      ? "distance"
      : "time",
  );

  return (
    <Flex
      vertical
      gap={6}
      className={`rounded-xl px-3.5 py-3 transition-colors ${
        set.completed
          ? "bg-emerald-50/70 ring-1 ring-emerald-300/80"
          : "border border-slate-200/70 bg-slate-50/80"
      }`}
    >
      <Flex align="center" justify="space-between" gap={8}>
        <Flex align="center" gap={8}>
          <Typography.Text strong className="!text-sm">
            Set {index + 1}
          </Typography.Text>
          <Typography.Text type="secondary" className="!text-xs tabular-nums">
            Prev: {previousLabel}
          </Typography.Text>
        </Flex>
        {set.completed ? (
          <CheckCircleFilled
            className="text-base !text-[#16a34a]"
            aria-label={`Set ${index + 1} completed`}
          />
        ) : null}
      </Flex>

      <Flex align="center" gap={10} wrap>
        {measureKind === "intensity_duration" ? (
          <>
            <IntensitySelect
              size="large"
              disabled={disabled}
              ariaLabel={`Set ${index + 1} intensity`}
              value={set.intensity}
              onChange={(intensity) => onChange({ intensity })}
              className="min-w-[10.5rem]"
            />
            {supportsDistance ? (
              <Segmented
                size="small"
                orientation="vertical"
                disabled={disabled}
                value={cardioMode}
                onChange={(value) => setCardioMode(value as CardioMetricMode)}
                options={[
                  { value: "time", label: "Time" },
                  { value: "distance", label: "Distance" },
                ]}
              />
            ) : null}
            <div className="min-w-[7rem] flex-1">
              {supportsDistance && cardioMode === "distance" ? (
                <DecimalField
                  size="large"
                  min={0.01}
                  placeholder="km"
                  disabled={disabled}
                  value={set.distance_km}
                  onCommit={(distance_km) => onChange({ distance_km, duration_seconds: null })}
                />
              ) : (
                <DecimalField
                  size="large"
                  integer
                  min={1}
                  placeholder="min"
                  disabled={disabled}
                  value={minutesFromSeconds(set.duration_seconds)}
                  onCommit={(minutes) =>
                    onChange({ duration_seconds: secondsFromMinutes(minutes), distance_km: null })
                  }
                />
              )}
            </div>
          </>
        ) : measureKind !== "duration" ? (
          <>
            {measureKind === "weight_reps" ? (
              <div className="min-w-[7rem] flex-1">
                <DecimalField
                  size="large"
                  placeholder="kg"
                  min={0}
                  disabled={disabled}
                  value={set.weight}
                  onCommit={(weight) => onChange({ weight })}
                />
              </div>
            ) : null}
            <div className="min-w-[6rem] flex-1">
              <DecimalField
                size="large"
                integer
                min={1}
                placeholder="reps"
                disabled={disabled}
                value={set.reps}
                onCommit={(reps) => onChange({ reps })}
              />
            </div>
          </>
        ) : (
          <div className="min-w-[7rem] flex-1">
            <DecimalField
              size="large"
              integer
              min={1}
              placeholder="sec"
              disabled={disabled}
              value={set.duration_seconds}
              onCommit={(duration_seconds) => onChange({ duration_seconds })}
            />
          </div>
        )}
      </Flex>
    </Flex>
  );
}
