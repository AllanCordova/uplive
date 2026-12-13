import { App, Flex, Typography } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import { BackButton } from "../../components/back-button";
import type { HabitServices } from "../composition";
import {
  HABIT_TEMPLATES,
  habitInputFromTemplate,
  type HabitTemplate,
} from "../domain/habit-templates";
import { HabitTemplatePicker } from "./habit-template-picker";

type HabitCreatePageProps = {
  existingTitles: string[];
  services: HabitServices;
};

export function HabitCreatePage({ existingTitles, services }: HabitCreatePageProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);

  function toggleTemplate(template: HabitTemplate) {
    setSelectedIds((current) =>
      current.includes(template.id)
        ? current.filter((id) => id !== template.id)
        : [...current, template.id],
    );
  }

  async function addSelected() {
    const selected = HABIT_TEMPLATES.filter((template) => selectedIds.includes(template.id));
    setAdding(true);
    try {
      for (const template of selected) {
        await services.createHabit(habitInputFromTemplate(template));
      }
      message.success(selected.length === 1 ? "Habit added" : "Habits added");
      navigate("/habits");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not add habits");
    } finally {
      setAdding(false);
    }
  }

  return (
    <Flex vertical gap={24}>
      <Flex align="center" gap={8}>
        <BackButton to="/habits" label="Back to habits" />
        <Flex vertical gap={2}>
          <Typography.Title level={2} className="!mb-0">
            New habit
          </Typography.Title>
          <Typography.Text type="secondary">Select the ready habits you want to add.</Typography.Text>
        </Flex>
      </Flex>

      <HabitTemplatePicker
        existingTitles={existingTitles}
        selectedIds={selectedIds}
        adding={adding}
        onToggle={toggleTemplate}
        onAdd={addSelected}
      />
    </Flex>
  );
}
