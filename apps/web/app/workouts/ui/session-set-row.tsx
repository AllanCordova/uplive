import { CheckCircleFilled } from "@ant-design/icons";
import { Flex, InputNumber, Typography } from "antd";
import { formatPreviousSet } from "../domain/previous-set-label";
import type { MeasureKind, SessionSet } from "../domain/workout";
import { DecimalField } from "./decimal-field";
import { minutesFromSeconds, secondsFromMinutes } from "./duration-minutes";

type SessionSetRowProps = {
  index: number;
  set: SessionSet;
  measureKind: MeasureKind;
  disabled: boolean;
  onChange: (input: {
    weight?: number | null;
    reps?: number | null;
    duration_seconds?: number | null;
    intensity?: number | null;
  }) => void | Promise<unknown>;
};

export function SessionSetRow({
  index,
  set,
  measureKind,
  disabled,
  onChange,
}: SessionSetRowProps) {
  const previousLabel = formatPreviousSet(set.previous, measureKind);

  return (
    <Flex
      vertical
      gap={6}
      className={`rounded-xl px-3 py-3 transition-colors ${
        set.completed ? "bg-[#f6ffed] ring-1 ring-[#b7eb8f]" : "bg-[#fafafa]"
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
            className="text-base !text-[#52c41a]"
            aria-label={`Set ${index + 1} completed`}
          />
        ) : null}
      </Flex>

      <Flex align="center" gap={10} wrap>
        {measureKind === "intensity_duration" ? (
          <>
            <InputNumber
              size="large"
              min={1}
              max={10}
              disabled={disabled}
              placeholder="1-10"
              aria-label={`Set ${index + 1} intensity`}
              value={set.intensity ?? undefined}
              addonBefore="Intensity"
              onChange={(intensity) => onChange({ intensity: intensity ?? null })}
            />
            <div className="min-w-[7rem] flex-1">
              <DecimalField
                size="large"
                integer
                min={1}
                placeholder="min"
                disabled={disabled}
                value={minutesFromSeconds(set.duration_seconds)}
                onCommit={(minutes) => onChange({ duration_seconds: secondsFromMinutes(minutes) })}
              />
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
