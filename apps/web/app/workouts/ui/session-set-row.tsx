import { CheckCircleFilled } from "@ant-design/icons";
import { Flex, Segmented, Typography } from "antd";
import { type ReactNode, useState } from "react";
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

function FieldGroup({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className ?? ""}`}>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </span>
      {children}
    </div>
  );
}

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
    <div
      className={`flex flex-col gap-3 rounded-2xl p-3.5 sm:p-4 transition-colors ${
        set.completed
          ? "border border-emerald-200/90 bg-emerald-50/60"
          : "border border-slate-200/80 bg-slate-50/80"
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

      {measureKind === "intensity_duration" ? (
        <div
          className={
            supportsDistance
              ? "flex flex-wrap items-end gap-2.5"
              : "grid grid-cols-2 gap-2.5 sm:gap-3"
          }
        >
          <FieldGroup
            label="Intensity"
            className={supportsDistance ? "min-w-[9.5rem] flex-1" : undefined}
          >
            <IntensitySelect
              size="large"
              disabled={disabled}
              ariaLabel={`Set ${index + 1} intensity`}
              value={set.intensity}
              onChange={(intensity) => onChange({ intensity })}
              className="w-full"
            />
          </FieldGroup>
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
          <FieldGroup
            label={supportsDistance && cardioMode === "distance" ? "Distance (km)" : "Duration"}
            className={supportsDistance ? "min-w-[7rem] flex-1" : undefined}
          >
            {supportsDistance && cardioMode === "distance" ? (
              <DecimalField
                size="large"
                min={0.01}
                placeholder="km"
                suffix="km"
                className="session-set-input"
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
                suffix="min"
                className="session-set-input"
                disabled={disabled}
                value={minutesFromSeconds(set.duration_seconds)}
                onCommit={(minutes) =>
                  onChange({ duration_seconds: secondsFromMinutes(minutes), distance_km: null })
                }
              />
            )}
          </FieldGroup>
        </div>
      ) : measureKind !== "duration" ? (
        <div className={measureKind === "weight_reps" ? "grid grid-cols-2 gap-2.5 sm:gap-3" : undefined}>
          {measureKind === "weight_reps" ? (
            <FieldGroup label="Weight">
              <DecimalField
                size="large"
                placeholder="kg"
                suffix="kg"
                className="session-set-input"
                min={0}
                disabled={disabled}
                value={set.weight}
                onCommit={(weight) => onChange({ weight })}
              />
            </FieldGroup>
          ) : null}
          <FieldGroup label="Reps">
            <DecimalField
              size="large"
              integer
              min={1}
              placeholder="reps"
              suffix="reps"
              className="session-set-input"
              disabled={disabled}
              value={set.reps}
              onCommit={(reps) => onChange({ reps })}
            />
          </FieldGroup>
        </div>
      ) : (
        <FieldGroup label="Duration">
          <DecimalField
            size="large"
            integer
            min={1}
            placeholder="sec"
            suffix="sec"
            className="session-set-input"
            disabled={disabled}
            value={set.duration_seconds}
            onCommit={(duration_seconds) => onChange({ duration_seconds })}
          />
        </FieldGroup>
      )}
    </div>
  );
}
