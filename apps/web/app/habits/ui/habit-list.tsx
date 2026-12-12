import { App, Card, Empty, Flex, Segmented, Typography } from "antd";
import { useMemo, useState } from "react";
import type { HabitServices } from "../composition";
import type { Habit, HabitInput, Weekday } from "../domain/habit";
import { habitInputFromTemplate, type HabitTemplate } from "../domain/habit-templates";
import { HabitForm } from "./habit-form";
import { HabitRow } from "./habit-row";
import { HabitStatsPanel } from "./habit-stats-panel";
import { HabitTemplatePicker } from "./habit-template-picker";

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
  const [draft, setDraft] = useState<HabitInput>();
  const [draftKey, setDraftKey] = useState("custom");
  const weekday = new Date().getDay() as Weekday;
  const date = todayIso();

  const visible = useMemo(() => {
    if (scope === "all") return habits;
    return habits.filter((habit) => habit.schedule_days.includes(weekday));
  }, [habits, scope, weekday]);

  async function reload() {
    setHabits(await services.listHabits(false));
  }

  function chooseTemplate(template: HabitTemplate) {
    setDraft(habitInputFromTemplate(template));
    setDraftKey(template.id);
    document.getElementById("habit-create-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function clearDraft() {
    setDraft(undefined);
    setDraftKey("custom");
  }

  async function handleCreate(input: HabitInput) {
    await services.createHabit(input);
    await reload();
    clearDraft();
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
      <HabitTemplatePicker
        existingTitles={habits.map((habit) => habit.title)}
        onChoose={chooseTemplate}
      />

      <Card id="habit-create-form" title={draft ? "New habit from ready habit" : "New habit"} className="shadow-sm">
        <HabitForm
          key={draftKey}
          initial={draft}
          submitLabel="Add habit"
          onSubmit={handleCreate}
          onCancel={draft ? clearDraft : undefined}
        />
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
