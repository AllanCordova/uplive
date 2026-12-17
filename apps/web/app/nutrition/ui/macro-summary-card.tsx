import { SettingOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Progress, Switch, Typography } from "antd";
import type { BodyProfileInput, MacroTotals, NutritionGoal } from "../domain/nutrition";
import { DayBalanceBar } from "./day-balance-bar";

type MacroSummaryCardProps = {
  goal: NutritionGoal;
  totals: MacroTotals;
  caloriesTarget: number;
  workoutKcal: number;
  basalKcal: number | null;
  workoutNote: string | null;
  profileComplete: boolean;
  includeWorkoutCalories: boolean;
  onEditGoal: () => void;
  onIncludeWorkoutCalories?: (include: boolean) => void;
  onSaveBodyProfile?: (input: BodyProfileInput) => Promise<void>;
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
    <Flex vertical gap={4} className="min-w-[8rem] flex-1">
      <Flex align="baseline" justify="space-between" gap={8}>
        <Typography.Text strong className="!text-xs uppercase tracking-wide !text-[#64748b]">
          {label}
        </Typography.Text>
        <Typography.Text className="!text-xs tabular-nums !text-[#0f172a]">
          <strong>{Math.round(consumed)}g</strong> / {Math.round(target)}g
        </Typography.Text>
      </Flex>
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
  basalKcal,
  workoutNote,
  profileComplete,
  includeWorkoutCalories,
  onEditGoal,
  onIncludeWorkoutCalories,
  onSaveBodyProfile,
}: MacroSummaryCardProps) {
  const calPct =
    caloriesTarget > 0 ? Math.min(100, Math.round((totals.calories / caloriesTarget) * 100)) : 0;
  const remaining = Math.round(caloriesTarget - totals.calories);
  const reachedTarget = remaining <= 0 && totals.calories <= caloriesTarget * 1.1;

  return (
    <Card className="shadow-sm">
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Flex align="center" gap={20}>
          <Progress
            type="circle"
            percent={calPct}
            size={92}
            strokeColor={reachedTarget ? "#16a34a" : "#8a6232"}
            format={() => (
              <div className="leading-tight tabular-nums">
                <div className="text-base font-bold text-[#0f172a]">{Math.round(totals.calories)}</div>
                <div className="text-[11px] text-[#64748b]">of {caloriesTarget}</div>
              </div>
            )}
          />
          <Flex vertical gap={4}>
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
        </Flex>

        <Button icon={<SettingOutlined />} onClick={onEditGoal}>
          Edit targets
        </Button>
      </Flex>

      <Flex align="center" justify="space-between" gap={12} className="!mt-4">
        <Typography.Text className="!text-sm">Add workout calories to today’s target?</Typography.Text>
        <Switch
          checked={includeWorkoutCalories}
          disabled={!onIncludeWorkoutCalories}
          onChange={(checked) => onIncludeWorkoutCalories?.(checked)}
          aria-label="Add workout calories to today’s target?"
        />
      </Flex>

      <div className="mt-5 grid gap-4 sm:grid-cols-3">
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
        basalKcal={basalKcal}
        workoutKcal={workoutKcal}
        workoutNote={workoutNote}
        profileComplete={profileComplete}
        onSaveBodyProfile={onSaveBodyProfile}
      />
    </Card>
  );
}
