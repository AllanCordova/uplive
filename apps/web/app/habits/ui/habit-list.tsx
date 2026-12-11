import { App, Card, Empty, Flex, Segmented, Typography } from "antd";
import { useMemo, useState } from "react";
import type { HabitServices } from "../composition";
import type { Habit, HabitInput, Weekday } from "../domain/habit";
import { HabitForm } from "./habit-form";
import { HabitRow } from "./habit-row";
import { HabitStatsPanel } from "./habit-stats-panel";

type HabitListProps = {
  initialHabits: Habit[];
  services: HabitServices;
};

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function HabitList({ initialHabits, services }: HabitListProps) {
  const { message } = App.useApp();
  const [habits, setHabits] = useState(initialHabits);
  const [scope, setScope] = useState<"today" | "all">("today");
  const [statsHabit, setStatsHabit] = useState<Habit | null>(null);
  const weekday = new Date().getDay() as Weekday;
  const date = todayIso();

  const visible = useMemo(() => {
    if (scope === "all") return habits;
    return habits.filter((habit) => habit.schedule_days.includes(weekday));
  }, [habits, scope, weekday]);

  async function reload() {
    setHabits(await services.listHabits(false));
  }

  async function handleCreate(input: HabitInput) {
    await services.createHabit(input);
    await reload();
    message.success("Habit created");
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
    await services.setCheckIn(habitId, date, count);
    await reload();
  }

  return (
    <Flex vertical gap={24}>
      <Card title="New habit" className="shadow-sm">
        <HabitForm submitLabel="Add habit" onSubmit={handleCreate} />
      </Card>

      <Card
        className="shadow-sm"
        title={
          <Flex align="baseline" gap={8}>
            <span>Habits</span>
            <Typography.Text type="secondary">{visible.length}</Typography.Text>
          </Flex>
        }
        extra={
          <Segmented
            value={scope}
            onChange={(value) => setScope(value as "today" | "all")}
            options={[
              { label: "Today", value: "today" },
              { label: "All", value: "all" },
            ]}
          />
        }
      >
        {visible.length === 0 ? (
          <Empty description={scope === "today" ? "Nothing scheduled today." : "No habits yet."} />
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
