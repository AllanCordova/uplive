import { Flex, Progress, Typography } from "antd";
import { dayBalance } from "../domain/day-balance";

type DayBalanceBarProps = {
  eaten: number;
  caloriesTarget: number;
  workoutKcal: number;
  workoutNote: string | null;
};

export function DayBalanceBar({ eaten, caloriesTarget, workoutKcal, workoutNote }: DayBalanceBarProps) {
  const balance = dayBalance({ eaten, caloriesTarget, workoutKcal, workoutNote });
  const budget = balance.target + balance.exercise;
  const percent = budget > 0 ? Math.min(100, Math.round((balance.eaten / budget) * 100)) : 0;
  const title =
    balance.kind === "deficit"
      ? `${balance.kcal} kcal deficit`
      : balance.kind === "surplus"
        ? `${balance.kcal} kcal surplus`
        : "Even for the day";
  const basis =
    balance.exercise > 0
      ? `Eaten ${balance.eaten} · target ${balance.target} + exercise ${balance.exercise}`
      : `Eaten ${balance.eaten} · target ${balance.target}`;

  return (
    <Flex vertical gap={4} className="mt-5">
      <Flex align="baseline" justify="space-between" gap={8}>
        <Typography.Text strong className="!text-xs uppercase tracking-wide !text-[#64748b]">
          Day balance
        </Typography.Text>
        <Typography.Text className="!text-xs tabular-nums !text-[#0f172a]">
          <strong>{title}</strong>
        </Typography.Text>
      </Flex>
      <Progress
        percent={percent}
        showInfo={false}
        size="small"
        strokeColor={balance.kind === "surplus" ? "#b45309" : "#8a6232"}
        railColor="#e2e8f0"
        aria-label={title}
      />
      <Typography.Text type="secondary" className="!text-xs">
        {balance.exerciseKnown ? basis : `${basis}. Exercise kcal needs a logged weight.`}
      </Typography.Text>
    </Flex>
  );
}
