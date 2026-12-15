import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Card, Empty, Flex, Segmented, Typography } from "antd";
import { useMemo, useState } from "react";
import type { HabitServices } from "../composition";
import { localTodayIso, type Habit, type HabitInput, type Weekday } from "../domain/habit";
import { HabitRow } from "./habit-row";
import { HabitStatsPanel } from "./habit-stats-panel";

type HabitListProps = {
  initialHabits: Habit[];
  services: HabitServices;
};

export function HabitList({ initialHabits, services }: HabitListProps) {
  const { message } = App.useApp();
  const [habits, setHabits] = useState(initialHabits);
  const [scope, setScope] = useState<"today" | "all">("today");
  const [statsHabit, setStatsHabit] = useState<Habit | null>(null);
  const weekday = new Date().getDay() as Weekday;
  const date = localTodayIso();

  const dueToday = useMemo(
    () => habits.filter((habit) => habit.schedule_days.includes(weekday)),
    [habits, weekday],
  );
  const doneToday = dueToday.filter((habit) => habit.today_count >= habit.target_per_day);
  const visible = scope === "all" ? habits : dueToday;

  async function reload() {
    setHabits(await services.listHabits(false));
  }

  async function handleUpdate(id: number, input: HabitInput) {
    const updated = await services.updateHabit(id, input);
    setHabits((current) => current.map((habit) => (habit.id === id ? updated : habit)));
  }

  async function handleDelete(id: number) {
    await services.deleteHabit(id);
    setHabits((current) => current.filter((habit) => habit.id !== id));
    message.success("Habit deleted");
  }

  async function handleCheckIn(habitId: number, count: number) {
    try {
      await services.setCheckIn(habitId, date, count);
      await reload();
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not update habit");
    }
  }

  return (
    <Flex vertical gap={28}>
      <Flex align="flex-start" justify="space-between" gap={16}>
        <Flex vertical gap={8}>
          <Typography.Title level={2} className="!mb-0">
            Habits
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            {dueToday.length === 0
              ? "No habits due today."
              : `${doneToday.length} of ${dueToday.length} done today.`}
          </Typography.Paragraph>
        </Flex>
        <Button
          type="primary"
          shape="circle"
          size="large"
          icon={<PlusOutlined />}
          aria-label="Add habit"
          href="/habits/new"
        />
      </Flex>

      <Card
        className="shadow-sm"
        title={
          <Flex align="baseline" gap={8}>
            <span>Your habits</span>
            <Typography.Text type="secondary">{visible.length}</Typography.Text>
          </Flex>
        }
        extra={
          <Segmented
            value={scope}
            onChange={(value) => setScope(value as "today" | "all")}
            options={[
              { label: `Today · ${dueToday.length}`, value: "today" },
              { label: `All · ${habits.length}`, value: "all" },
            ]}
          />
        }
      >
        {visible.length === 0 ? (
          <Empty description={scope === "today" ? "Nothing scheduled today." : "No habits yet."}>
            <Button type="primary" href="/habits/new">
              Add habit
            </Button>
          </Empty>
        ) : (
          <Flex vertical gap={12}>
            {visible.map((habit) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                todayIso={date}
                scheduledToday={habit.schedule_days.includes(weekday)}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
                onCheckIn={handleCheckIn}
                onOpenStats={setStatsHabit}
              />
            ))}
          </Flex>
        )}
      </Card>

      <HabitStatsPanel
        habit={statsHabit}
        open={statsHabit !== null}
        onClose={() => setStatsHabit(null)}
        loadStats={services.getStats}
      />
    </Flex>
  );
}
