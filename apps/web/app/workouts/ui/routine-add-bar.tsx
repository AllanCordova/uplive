import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex, Input, InputNumber, Typography } from "antd";
import type { Exercise } from "../domain/workout";
import { DecimalField } from "./decimal-field";

type RoutineAddBarProps = {
  picked?: Exercise;
  customName: string;
  timed: boolean;
  sets: number;
  reps: number | null;
  weight: number | null;
  minutes: number | null;
  intensity: number | null;
  onCustomName: (value: string) => void;
  onSets: (value: number) => void;
  onReps: (value: number | null) => void;
  onWeight: (value: number | null) => void;
  onMinutes: (value: number | null) => void;
  onIntensity: (value: number | null) => void;
  onAdd: () => void;
  wide?: boolean;
};

export function RoutineAddBar({
  picked,
  customName,
  timed,
  sets,
  reps,
  weight,
  minutes,
  intensity,
  onCustomName,
  onSets,
  onReps,
  onWeight,
  onMinutes,
  onIntensity,
  onAdd,
  wide = false,
}: RoutineAddBarProps) {
  const ready = Boolean(picked) || customName.trim().length > 0;

  return (
    <Flex
      vertical={!wide}
      align={wide ? "center" : undefined}
      gap={8}
      wrap={wide}
      className="rounded-xl border border-black/5 bg-[#fafafa] px-3 py-3"
    >
      <div className={wide ? "min-w-[12rem] flex-1" : undefined}>
        <Typography.Text strong className="!mb-2 !block">
          {picked?.name ?? "Select an activity"}
        </Typography.Text>
        <Input
          value={customName}
          placeholder={timed ? "Or create a custom activity" : "Or create a custom exercise"}
          maxLength={80}
          onChange={(event) => onCustomName(event.target.value)}
        />
      </div>
      <Flex gap={8} wrap>
        <InputNumber min={1} max={20} value={sets} addonBefore="Sets" onChange={(value) => onSets(value ?? 1)} />
        {timed ? (
          <>
            <InputNumber
              min={1}
              max={300}
              value={minutes ?? undefined}
              addonBefore="Min"
              onChange={onMinutes}
            />
            <InputNumber
              min={1}
              max={10}
              value={intensity ?? undefined}
              addonBefore="Intensity"
              onChange={onIntensity}
            />
          </>
        ) : (
          <>
            <InputNumber
              min={1}
              max={100}
              value={reps ?? undefined}
              addonBefore="Reps"
              onChange={onReps}
            />
            <div className="w-28">
              <DecimalField value={weight} placeholder="kg" onCommit={onWeight} />
            </div>
          </>
        )}
      </Flex>
      <Button type="primary" icon={<PlusOutlined />} disabled={!ready} onClick={onAdd}>
        Add
      </Button>
    </Flex>
  );
}
