import { Button, Flex, Progress, Segmented, Tag, Typography } from "antd";
import { useState } from "react";
import {
  GOAL_DIRECTION_LABELS,
  WEEKLY_RATE_OPTIONS,
  type AdaptiveSuggestion,
} from "../domain/body-weight";
import type { GoalDirection, NutritionGoalInput } from "../domain/nutrition";
import { AdaptiveSuggestionEditor } from "./adaptive-suggestion-editor";

type AdaptiveCheckinCardProps = {
  suggestion: AdaptiveSuggestion;
  onUpdateGoal: (input: NutritionGoalInput) => Promise<void>;
};

export function AdaptiveCheckinCard({ suggestion, onUpdateGoal }: AdaptiveCheckinCardProps) {
  const goal = suggestion.current_goal;
  const direction: GoalDirection = goal.goal_direction ?? "maintain";
  const rate = goal.weekly_rate_kg ?? 0;
  const [updatingPref, setUpdatingPref] = useState(false);

  async function saveDirection(nextDirection: GoalDirection, nextRate: number) {
    setUpdatingPref(true);
    try {
      await onUpdateGoal({
        calories_target: goal.calories_target,
        protein_target_g: goal.protein_target_g,
        carbs_target_g: goal.carbs_target_g,
        fat_target_g: goal.fat_target_g,
        goal_direction: nextDirection,
        weekly_rate_kg: nextDirection === "maintain" ? 0 : nextRate || 0.5,
      });
    } finally {
      setUpdatingPref(false);
    }
  }

  const foodPct = Math.min(
    100,
    Math.round((suggestion.logged_food_days / suggestion.required_food_days) * 100),
  );
  const weightPct = Math.min(
    100,
    Math.round((suggestion.weight_logs_count / suggestion.required_weight_logs) * 100),
  );

  return (
    <div className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3.5">
      <Flex vertical gap={12}>
        <Flex align="center" justify="space-between" gap={8} wrap>
          <Typography.Text strong className="!text-sm">
            Adaptive calorie check-in
          </Typography.Text>
          <Tag
            color={suggestion.status === "ready" ? "blue" : "default"}
            className="!m-0 !text-[11px]"
          >
            {suggestion.status === "ready" ? "Suggestion ready" : "Collecting data"}
          </Tag>
        </Flex>

        <Flex align="center" gap={8} wrap>
          <Segmented
            size="small"
            disabled={updatingPref}
            value={direction}
            options={(["lose", "maintain", "gain"] as const).map((dir) => ({
              value: dir,
              label: GOAL_DIRECTION_LABELS[dir],
            }))}
            onChange={(value) => void saveDirection(value as GoalDirection, rate || 0.5)}
          />
          {direction !== "maintain" ? (
            <Flex align="center" gap={4} wrap>
              {WEEKLY_RATE_OPTIONS.map((option) => (
                <Button
                  key={option}
                  size="small"
                  disabled={updatingPref}
                  type={Math.abs(rate - option) < 0.01 ? "primary" : "default"}
                  onClick={() => void saveDirection(direction, option)}
                >
                  {option} kg/wk
                </Button>
              ))}
            </Flex>
          ) : null}
        </Flex>

        {suggestion.status === "ready" && suggestion.suggested_goal ? (
          <Flex vertical gap={10}>
            <Typography.Text type="secondary" className="!text-xs">
              {suggestion.reason}
            </Typography.Text>
            <AdaptiveSuggestionEditor
              key={`${suggestion.suggested_goal.calories_target}-${direction}-${rate}`}
              initial={suggestion.suggested_goal}
              direction={direction}
              weeklyRate={rate}
              onApply={onUpdateGoal}
            />
          </Flex>
        ) : (
          <Flex vertical gap={8}>
            <Typography.Text type="secondary" className="!text-xs">
              {suggestion.reason}
            </Typography.Text>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <Flex justify="space-between" className="text-[11px] text-[#64748b] tabular-nums">
                  <span>Food days logged</span>
                  <span>
                    {suggestion.logged_food_days}/{suggestion.required_food_days}
                  </span>
                </Flex>
                <Progress percent={foodPct} showInfo={false} size="small" strokeColor="#8a6232" />
              </div>
              <div>
                <Flex justify="space-between" className="text-[11px] text-[#64748b] tabular-nums">
                  <span>Weigh-ins ({suggestion.weight_span_days}d span)</span>
                  <span>
                    {suggestion.weight_logs_count}/{suggestion.required_weight_logs}
                  </span>
                </Flex>
                <Progress percent={weightPct} showInfo={false} size="small" strokeColor="#8a6232" />
              </div>
            </div>
          </Flex>
        )}
      </Flex>
    </div>
  );
}
