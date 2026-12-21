import { SettingOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Progress, Switch, Typography } from "antd";
import type { MacroTotals, NutritionGoal } from "../domain/nutrition";
import { DayBalanceBar } from "./day-balance-bar";

type MacroSummaryCardProps = {
  goal: NutritionGoal;
  totals: MacroTotals;
  caloriesTarget: number;
  workoutKcal: number;
  workoutNote: string | null;
  includeWorkoutCalories: boolean;
  onEditGoal: () => void;
  onIncludeWorkoutCalories?: (include: boolean) => void;
};

type MacroBarProps = {
  label: string;
  consumed: number;
  target: number;
  color: string;
};

function MacroBar({ label, consumed, target, color }: MacroBarProps) {
  const pct = target > 0 ? Math.min(100, Math.round((consumed / target) * 100)) : 0;
  const reached = target > 0 && consumed >= target;

  return (
    <Flex vertical gap={4} className="min-w-0">
      <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2">
        <Typography.Text strong className="!text-[11px] uppercase tracking-wide !text-[#64748b] sm:!text-xs">
          {label}
        </Typography.Text>
        <Typography.Text className="!text-xs tabular-nums !text-[#0f172a]">
          <strong>{Math.round(consumed)}g</strong> / {Math.round(target)}g
        </Typography.Text>
      </div>
      <Progress
        percent={pct}
        showInfo={false}
        size="small"
        strokeColor={reached ? "#16a34a" : color}
        railColor="#e2e8f0"
      />
    </Flex>
  );
}

export function MacroSummaryCard({
  goal,
  totals,
  caloriesTarget,
  workoutKcal,
  workoutNote,
  includeWorkoutCalories,
  onEditGoal,
  onIncludeWorkoutCalories,
}: MacroSummaryCardProps) {
  const calPct =
    caloriesTarget > 0 ? Math.min(100, Math.round((totals.calories / caloriesTarget) * 100)) : 0;
  const remaining = Math.round(caloriesTarget - totals.calories);
  const reachedTarget = remaining <= 0 && totals.calories <= caloriesTarget * 1.1;

  return (
    <Card className="shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-5">
          <Progress
            type="circle"
            percent={calPct}
            size={84}
            strokeColor={reachedTarget ? "#16a34a" : "#8a6232"}
            format={() => (
              <div className="leading-tight tabular-nums">
                <div className="text-base font-bold text-[#0f172a]">{Math.round(totals.calories)}</div>
                <div className="text-[11px] text-[#64748b]">of {caloriesTarget}</div>
              </div>
            )}
          />
          <Flex vertical gap={4} className="min-w-0 flex-1">
            <Typography.Text strong className="!text-base !text-[#0f172a]">
              {remaining >= 0
                ? `${remaining} kcal remaining`
                : `${Math.abs(remaining)} kcal over target`}
            </Typography.Text>
            <Typography.Text type="secondary" className="!text-xs">
              Daily target · {caloriesTarget} kcal
              {includeWorkoutCalories ? ` · includes ${workoutKcal} estimated workout kcal` : ""}
            </Typography.Text>
          </Flex>
        </div>

        <Button
          icon={<SettingOutlined />}
          aria-label="Edit targets"
          className="shrink-0"
          onClick={onEditGoal}
        >
          <span className="hidden sm:inline">Edit targets</span>
        </Button>
      </div>

      <Flex align="center" justify="space-between" gap={12} className="!mt-4">
        <Typography.Text className="!text-sm">Add workout calories to today’s target?</Typography.Text>
        <Switch
          checked={includeWorkoutCalories}
          disabled={!onIncludeWorkoutCalories}
          onChange={(checked) => onIncludeWorkoutCalories?.(checked)}
          aria-label="Add workout calories to today’s target?"
        />
      </Flex>

      <div className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-4">
        <MacroBar
          label="Protein"
          consumed={totals.protein_g}
          target={goal.protein_target_g}
          color="#8a6232"
        />
        <MacroBar
          label="Carbs"
          consumed={totals.carbs_g}
          target={goal.carbs_target_g}
          color="#f59e0b"
        />
        <MacroBar
          label="Fat"
          consumed={totals.fat_g}
          target={goal.fat_target_g}
          color="#6366f1"
        />
      </div>
      <DayBalanceBar
        eaten={totals.calories}
        caloriesTarget={goal.calories_target}
        workoutKcal={workoutKcal}
        workoutNote={workoutNote}
      />
    </Card>
  );
}
