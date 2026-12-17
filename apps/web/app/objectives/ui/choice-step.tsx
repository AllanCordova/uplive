import { Button } from "antd";
import type { QuizOption } from "../domain/objective-questions";

type ChoiceStepProps = {
  options: QuizOption[];
  disabled: boolean;
  selected?: string[];
  onPick: (value: string) => void;
};

export function ChoiceStep({ options, disabled, selected, onPick }: ChoiceStepProps) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((option) => {
        const pressed = selected?.includes(option.value) ?? false;
        return (
          <Button
            key={option.value}
            size="large"
            block
            disabled={disabled}
            type={pressed ? "primary" : "default"}
            aria-pressed={selected ? pressed : undefined}
            className="!h-14 !text-base"
            onClick={() => onPick(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
