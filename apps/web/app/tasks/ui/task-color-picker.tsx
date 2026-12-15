import { Flex } from "antd";
import { TASK_COLORS, type TaskColor } from "../domain/task";
import { TASK_COLOR_SWATCH } from "../domain/task-colors";

type TaskColorPickerProps = {
  value?: TaskColor;
  onChange?: (value: TaskColor) => void;
};

export function TaskColorPicker({ value = "none", onChange }: TaskColorPickerProps) {
  return (
    <Flex gap={8} wrap>
      {TASK_COLORS.map((color) => {
        const selected = value === color;
        return (
          <button
            key={color}
            type="button"
            aria-label={`Color ${color}`}
            aria-pressed={selected}
            onClick={() => onChange?.(color)}
            className={`h-8 w-8 rounded-full border-2 transition ${
              selected ? "border-[rgba(0,0,0,0.75)] scale-110" : "border-transparent"
            }`}
            style={{
              backgroundColor: TASK_COLOR_SWATCH[color],
              boxShadow: color === "none" ? "inset 0 0 0 1px #dadce0" : undefined,
            }}
          />
        );
      })}
    </Flex>
  );
}
