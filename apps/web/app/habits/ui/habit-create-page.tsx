import { PlusOutlined } from "@ant-design/icons";
import { App, Button, Flex, Modal } from "antd";
import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { PageHeader } from "../../components/page-header";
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
    <Flex vertical gap={20}>
      <PageHeader
        className="!mb-0"
        back={{ to: "/habits", label: "Back to habits" }}
        title="New habit"
        subtitle="Select ready habits or create a custom one from scratch."
        actions={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            aria-label="Create custom habit"
            disabled={adding}
            onClick={() => setCustomOpen(true)}
          >
            <span className="hidden sm:inline">Create custom habit</span>
            <span className="sm:hidden">Custom</span>
          </Button>
        }
      />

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
