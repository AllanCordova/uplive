import { Flex, InputNumber, Typography } from "antd";
import type { SessionSet } from "../domain/workout";
import { DecimalField } from "./decimal-field";
import { minutesFromSeconds, secondsFromMinutes } from "./duration-minutes";

type SessionSetRowProps = {
  index: number;
  set: SessionSet;
  measureKind: string;
  disabled: boolean;
  onChange: (input: {
    weight?: number | null;
    reps?: number | null;
    duration_seconds?: number | null;
    intensity?: number | null;
  }) => void | Promise<void>;
};

export function SessionSetRow({
  index,
  set,
  measureKind,
  disabled,
  onChange,
}: SessionSetRowProps) {
  return (
    <Flex
      align="center"
      gap={12}
      wrap
      className={`rounded-xl px-3 py-3 ${set.completed ? "bg-[#f6ffed]" : "bg-[#fafafa]"}`}
    >
      <Typography.Text className="w-12 !text-lg" strong>
        {index + 1}
      </Typography.Text>
      {measureKind === "intensity_duration" ? (
        <>
          <InputNumber
            size="large"
            min={1}
            max={10}
            disabled={disabled}
            placeholder="1-10"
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
  );
}
