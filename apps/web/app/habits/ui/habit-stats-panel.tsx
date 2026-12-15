import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { App, Button, Drawer, Flex, Spin, Typography } from "antd";
import { useEffect, useState } from "react";
import type { Habit } from "../domain/habit";
import type { HabitStats } from "../domain/habit-stats";
import { HabitMonthGrid } from "./habit-month-grid";
import { HabitStatsSummary } from "./habit-stats-summary";

type HabitStatsPanelProps = {
  habit: Habit | null;
  open: boolean;
  onClose: () => void;
  loadStats: (habitId: number, month: string) => Promise<HabitStats>;
};

function shiftMonth(month: string, delta: number) {
  const [year, mon] = month.split("-").map(Number);
  const date = new Date(year, mon - 1 + delta, 1);
  const nextYear = date.getFullYear();
  const nextMon = String(date.getMonth() + 1).padStart(2, "0");
  return `${nextYear}-${nextMon}`;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(month: string) {
  const [year, mon] = month.split("-").map(Number);
  return new Date(year, mon - 1, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function HabitStatsPanel({ habit, open, onClose, loadStats }: HabitStatsPanelProps) {
  return (
    <Drawer
      title={habit ? habit.title : "Habit stats"}
      open={open}
      onClose={onClose}
      width={400}
      destroyOnHidden
    >
      {habit ? (
        <HabitStatsPanelBody key={habit.id} habit={habit} loadStats={loadStats} />
      ) : null}
    </Drawer>
  );
}

function HabitStatsPanelBody({
  habit,
  loadStats,
}: {
  habit: Habit;
  loadStats: (habitId: number, month: string) => Promise<HabitStats>;
}) {
  const [month, setMonth] = useState(currentMonth);

  return (
    <Flex vertical gap={20}>
      <Flex align="center" justify="space-between">
        <Button
          type="text"
          icon={<LeftOutlined />}
          aria-label="Previous month"
          onClick={() => setMonth((value) => shiftMonth(value, -1))}
        />
        <Typography.Text strong>{monthLabel(month)}</Typography.Text>
        <Button
          type="text"
          icon={<RightOutlined />}
          aria-label="Next month"
          onClick={() => setMonth((value) => shiftMonth(value, 1))}
        />
      </Flex>
      <HabitStatsLoader key={month} habitId={habit.id} month={month} loadStats={loadStats} />
    </Flex>
  );
}

function HabitStatsLoader({
  habitId,
  month,
  loadStats,
}: {
  habitId: number;
  month: string;
  loadStats: (habitId: number, month: string) => Promise<HabitStats>;
}) {
  const { message } = App.useApp();
  const [stats, setStats] = useState<HabitStats | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadStats(habitId, month)
      .then((next) => {
        if (!cancelled) setStats(next);
      })
      .catch((error) => {
        if (!cancelled) {
          message.error(error instanceof Error ? error.message : "Could not load stats");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [habitId, month, loadStats, message]);

  if (!stats) {
    return (
      <div className="flex justify-center py-10">
        <Spin />
      </div>
    );
  }

  return (
    <>
      <HabitStatsSummary stats={stats} />
      <div>
        <Typography.Text strong className="!mb-3 !block">
          Month history
        </Typography.Text>
        <HabitMonthGrid days={stats.days} />
      </div>
    </>
  );
}
