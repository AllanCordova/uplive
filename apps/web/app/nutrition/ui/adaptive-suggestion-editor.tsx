import { Button, Flex, InputNumber, Typography } from "antd";
import { useState } from "react";
import type { SuggestedGoalTargets } from "../domain/body-weight";
import type { GoalDirection, NutritionGoalInput } from "../domain/nutrition";

type AdaptiveSuggestionEditorProps = {
  initial: SuggestedGoalTargets;
  direction: GoalDirection;
  weeklyRate: number;
  onApply: (input: NutritionGoalInput) => Promise<void>;
};

export function AdaptiveSuggestionEditor({
  initial,
  direction,
  weeklyRate,
  onApply,
}: AdaptiveSuggestionEditorProps) {
  const [calories, setCalories] = useState(initial.calories_target);
  const [protein, setProtein] = useState(initial.protein_target_g);
  const [carbs, setCarbs] = useState(initial.carbs_target_g);
  const [fat, setFat] = useState(initial.fat_target_g);
  const [applying, setApplying] = useState(false);

  async function handleApply() {
    setApplying(true);
    try {
      await onApply({
        calories_target: Math.round(calories),
        protein_target_g: protein,
        carbs_target_g: carbs,
        fat_target_g: fat,
        goal_direction: direction,
        weekly_rate_kg: direction === "maintain" ? 0 : weeklyRate,
      });
    } finally {
      setApplying(false);
    }
  }

  return (
    <Flex vertical gap={10}>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Calories
          </Typography.Text>
          <InputNumber
            min={1200}
            max={10000}
            step={10}
            value={calories}
            suffix="kcal"
            className="!w-full"
            aria-label="Suggested calories"
            onChange={(value) => setCalories(Number(value) || 0)}
          />
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Protein
          </Typography.Text>
          <InputNumber
            min={0}
            value={protein}
            suffix="g"
            className="!w-full"
            aria-label="Suggested protein"
            onChange={(value) => setProtein(Number(value) || 0)}
          />
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Carbs
          </Typography.Text>
          <InputNumber
            min={0}
            value={carbs}
            suffix="g"
            className="!w-full"
            aria-label="Suggested carbs"
            onChange={(value) => setCarbs(Number(value) || 0)}
          />
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Fat
          </Typography.Text>
          <InputNumber
            min={0}
            value={fat}
            suffix="g"
            className="!w-full"
            aria-label="Suggested fat"
            onChange={(value) => setFat(Number(value) || 0)}
          />
        </div>
      </div>

      <Flex align="center" justify="space-between" gap={8} wrap>
        <Typography.Text type="secondary" className="!text-xs">
          Editable — nothing changes until you apply.
        </Typography.Text>
        <Button type="primary" loading={applying} onClick={() => void handleApply()}>
          Apply targets
        </Button>
      </Flex>
    </Flex>
  );
}
