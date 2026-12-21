import { CalculatorOutlined } from "@ant-design/icons";
import { Button, Collapse, Flex, InputNumber, Select, Typography } from "antd";
import { ACTIVITY_OPTIONS, DIRECTION_OPTIONS, type ActivityLevel, type BiologicalSex, type GoalDirection } from "../domain/tdee-calculator";

type NutritionGoalEstimateProps = {
  sex: BiologicalSex;
  ageYears: number;
  weightKg: number;
  heightCm: number;
  activity: ActivityLevel;
  direction: GoalDirection;
  onSex: (value: BiologicalSex) => void;
  onAgeYears: (value: number) => void;
  onWeightKg: (value: number) => void;
  onHeightCm: (value: number) => void;
  onActivity: (value: ActivityLevel) => void;
  onDirection: (value: GoalDirection) => void;
  onApply: () => void;
};

export function NutritionGoalEstimate({
  sex,
  ageYears,
  weightKg,
  heightCm,
  activity,
  direction,
  onSex,
  onAgeYears,
  onWeightKg,
  onHeightCm,
  onActivity,
  onDirection,
  onApply,
}: NutritionGoalEstimateProps) {
  return (
    <Collapse
      className="!mb-4"
      size="small"
      items={[
        {
          key: "tdee",
          label: (
            <Flex align="center" gap={6}>
              <CalculatorOutlined />
              <span>Estimate targets (Mifflin-St Jeor helper)</span>
            </Flex>
          ),
          children: (
            <Flex vertical gap={10}>
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={sex}
                  onChange={onSex}
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                  ]}
                />
                <InputNumber value={ageYears} min={14} max={100} addonAfter="yrs" className="w-full" onChange={(value) => value && onAgeYears(value)} />
                <InputNumber value={weightKg} min={30} max={250} addonAfter="kg" className="w-full" onChange={(value) => value && onWeightKg(value)} />
                <InputNumber value={heightCm} min={120} max={230} addonAfter="cm" className="w-full" onChange={(value) => value && onHeightCm(value)} />
              </div>
              <Select value={activity} onChange={onActivity} options={ACTIVITY_OPTIONS} />
              <Select value={direction} onChange={onDirection} options={DIRECTION_OPTIONS} />
              <Button type="default" onClick={onApply}>
                Fill estimated targets
              </Button>
              <Typography.Text type="secondary" className="!text-xs">
                Fills the fields above without saving until you confirm.
              </Typography.Text>
            </Flex>
          ),
        },
      ]}
    />
  );
}
