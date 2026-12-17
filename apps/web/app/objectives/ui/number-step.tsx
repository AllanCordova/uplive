import { InputNumber } from "antd";
import type { QuizQuestion } from "../domain/objective-questions";

type NumberStepProps = {
  details: NonNullable<QuizQuestion["number"]>;
  value: number | null;
  onChange: (value: number | null) => void;
};

export function NumberStep({ details, value, onChange }: NumberStepProps) {
  return (
    <InputNumber
      size="large"
      className="!h-14 !w-full !text-lg"
      min={details.min}
      max={details.max}
      addonAfter={details.addon}
      value={value}
      onChange={onChange}
    />
  );
}
