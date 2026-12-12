import { Button, Flex, Typography } from "antd";
import { useMemo, useState } from "react";
import type { NextLoad, Routine } from "../domain/workout";
import { DecimalField } from "./decimal-field";
import { minutesFromSeconds, secondsFromMinutes } from "./duration-minutes";

type RoutineNextLoadProps = {
  routine: Routine;
  suggestions: NextLoad[];
  busy: boolean;
  onApply: (suggestions: NextLoad[]) => Promise<void>;
};

export function RoutineNextLoad({ routine, suggestions, busy, onApply }: RoutineNextLoadProps) {
  const initial = useMemo(() => suggestions, [suggestions]);
  const [drafts, setDrafts] = useState(initial);
  if (suggestions.length === 0) return null;

  function update(exerciseId: number, patch: Partial<NextLoad>) {
    setDrafts((current) =>
      current.map((item) => (item.exercise_id === exerciseId ? { ...item, ...patch } : item)),
    );
  }

  return (
    <Flex vertical gap={12} className="rounded-2xl bg-white px-5 py-4 shadow-sm">
      <div>
        <Typography.Text strong>Next load</Typography.Text>
        <Typography.Paragraph type="secondary" className="!mb-0 !text-sm">
          Suggestions stay editable and apply only after you confirm.
        </Typography.Paragraph>
      </div>
      {drafts.map((item) => (
        <Flex key={item.exercise_id} vertical gap={8} className="rounded-xl bg-[#fafafa] px-3 py-3">
          <Typography.Text>{item.exercise_name}</Typography.Text>
          <Flex gap={8} wrap>
            {item.measure_kind === "weight_reps" ? (
              <DecimalField
                placeholder="kg"
                min={0}
                value={item.suggested_weight}
                onCommit={(suggested_weight) => update(item.exercise_id, { suggested_weight })}
              />
            ) : null}
            {item.measure_kind === "weight_reps" || item.measure_kind === "reps_only" ? (
              <DecimalField
                integer
                min={1}
                placeholder="reps"
                value={item.suggested_reps}
                onCommit={(suggested_reps) => update(item.exercise_id, { suggested_reps })}
              />
            ) : null}
            {item.measure_kind === "duration" ? (
              <DecimalField
                integer
                min={1}
                placeholder="sec"
                value={item.suggested_duration_seconds}
                onCommit={(suggested_duration_seconds) =>
                  update(item.exercise_id, { suggested_duration_seconds })
                }
              />
            ) : null}
            {item.measure_kind === "intensity_duration" ? (
              <>
                <DecimalField
                  integer
                  min={1}
                  placeholder="1-10"
                  value={item.suggested_intensity}
                  onCommit={(suggested_intensity) => update(item.exercise_id, { suggested_intensity })}
                />
                <DecimalField
                  integer
                  min={1}
                  placeholder="min"
                  value={minutesFromSeconds(item.suggested_duration_seconds)}
                  onCommit={(minutes) =>
                    update(item.exercise_id, { suggested_duration_seconds: secondsFromMinutes(minutes) })
                  }
                />
              </>
            ) : null}
          </Flex>
        </Flex>
      ))}
      <Button type="primary" disabled={busy || routine.exercises.length === 0} onClick={() => onApply(drafts)}>
        Apply next load
      </Button>
    </Flex>
  );
}
