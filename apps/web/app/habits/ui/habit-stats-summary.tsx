import { FireOutlined } from "@ant-design/icons";
import { Flex, Progress, Typography } from "antd";
import type { ReactNode } from "react";
import type { HabitStats } from "../domain/habit-stats";

type HabitStatsSummaryProps = {
  stats: HabitStats;
};

function percent(rate: number) {
  return Math.round(rate * 100);
}

export function HabitStatsSummary({ stats }: HabitStatsSummaryProps) {
  return (
    <Flex vertical gap={16}>
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="7-day rate">
          <Progress
            type="circle"
            percent={percent(stats.completion_rate_7d)}
            size={72}
            strokeColor="#007aff"
          />
        </StatTile>
        <StatTile label="30-day rate">
          <Progress
            type="circle"
            percent={percent(stats.completion_rate_30d)}
            size={72}
            strokeColor="#007aff"
          />
        </StatTile>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Current streak">
          <Typography.Text strong className="!text-lg">
            <FireOutlined className="!text-[#f59e0b]" /> {stats.current_streak}
          </Typography.Text>
        </StatTile>
        <StatTile label="Best streak">
          <Typography.Text strong className="!text-lg">
            {stats.best_streak}
          </Typography.Text>
        </StatTile>
      </div>
    </Flex>
  );
}

function StatTile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-3 text-center">
      <Typography.Text type="secondary" className="!mb-2 !block !text-xs">
        {label}
      </Typography.Text>
      <div className="flex justify-center">{children}</div>
    </div>
  );
}
