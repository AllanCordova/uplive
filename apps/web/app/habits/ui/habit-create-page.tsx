import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Flex, Modal, Typography } from "antd";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { BackButton } from "../../components/back-button";
import type { HabitServices } from "../composition";
import type { HabitInput } from "../domain/habit";
import {
  HABIT_TEMPLATES,
  habitInputFromTemplate,
  type HabitTemplate,
} from "../domain/habit-templates";
import { HabitForm } from "./habit-form";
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
  const [customOpen, setCustomOpen] = useState(false);
  const leaveCustom = useRef<(leave: () => void) => void>((leave) => leave());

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

  async function handleCreateCustom(input: HabitInput) {
    await services.createHabit(input);
    setCustomOpen(false);
    message.success("Habit created");
    navigate("/habits");
  }

  return (
    <Flex vertical gap={24}>
      <Flex align="center" justify="space-between" gap={16} wrap>
        <Flex align="center" gap={8}>
          <BackButton to="/habits" label="Back to habits" />
          <Flex vertical gap={2}>
            <Typography.Title level={2} className="!mb-0">
              New habit
            </Typography.Title>
            <Typography.Text type="secondary">
              Select ready habits or create a custom one from scratch.
            </Typography.Text>
          </Flex>
        </Flex>
        <Button
          type="primary"
          size="large"
          icon={<PlusOutlined />}
          disabled={adding}
          onClick={() => setCustomOpen(true)}
        >
          Create custom habit
        </Button>
      </Flex>

      <HabitTemplatePicker
        existingTitles={existingTitles}
        selectedIds={selectedIds}
        adding={adding}
        onToggle={toggleTemplate}
        onAdd={addSelected}
      />

      <Modal
        title="Create custom habit"
        open={customOpen}
        onCancel={() => leaveCustom.current(() => setCustomOpen(false))}
        footer={null}
        destroyOnHidden
        centered
      >
        <HabitForm
          submitLabel="Create habit"
          onCancel={() => setCustomOpen(false)}
          onBindLeave={(requestLeave) => {
            leaveCustom.current = requestLeave;
          }}
          onSubmit={handleCreateCustom}
        />
      </Modal>
    </Flex>
  );
}
