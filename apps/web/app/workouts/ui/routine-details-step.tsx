import { Button, Checkbox, Flex, Form, Input, Select, Switch, Typography } from "antd";
import { WEEKDAY_LABELS, WEEKDAYS } from "../../habits/domain/habit";
import type { LinkedHabitOption } from "../domain/workout";
import { RoutineCoverField } from "./routine-cover-field";

type RoutineDetailsStepProps = {
  coverUrl?: string | null;
  cover: File | null;
  coverError?: string;
  habits: LinkedHabitOption[];
  submitLabel: string;
  saving: boolean;
  canSave: boolean;
  error?: string;
  onBack?: () => void;
  onCoverChange: (file: File | null) => void;
  onCoverError: (error?: string) => void;
};

export function RoutineDetailsStep({
  coverUrl,
  cover,
  coverError,
  habits,
  submitLabel,
  saving,
  canSave,
  error,
  onBack,
  onCoverChange,
  onCoverError,
}: RoutineDetailsStepProps) {
  return (
    <>
      <div className="grid gap-x-4 md:grid-cols-2">
        <Form.Item
          name="name"
          label="Routine name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input placeholder="Push" maxLength={80} />
        </Form.Item>
        <Form.Item name="repeats" label="Repeat weekly" valuePropName="checked">
          <Switch />
        </Form.Item>
      </div>
      <Form.Item label="Cover">
        <RoutineCoverField
          coverUrl={coverUrl}
          file={cover}
          error={coverError}
          onChange={onCoverChange}
          onError={onCoverError}
        />
      </Form.Item>
      <Form.Item
        name="habit_id"
        label="Linked habit"
        help="Optional: completing a workout session checks in this habit once for that date."
      >
        <Select
          allowClear
          placeholder={habits.length > 0 ? "Select an existing habit" : "No habits yet"}
          disabled={habits.length === 0}
          options={habits.map((habit) => ({ value: habit.id, label: habit.title }))}
        />
      </Form.Item>
      <Form.Item name="notes" label="Notes">
        <Input.TextArea rows={3} maxLength={2000} />
      </Form.Item>
      <Form.Item
        name="schedule_days"
        label="Weekdays"
        help="Like habits: which days this routine repeats."
      >
        <Checkbox.Group
          options={WEEKDAYS.map((day) => ({ label: WEEKDAY_LABELS[day], value: day }))}
        />
      </Form.Item>
      {error ? (
        <Typography.Text type="danger" className="!mb-3 !block">
          {error}
        </Typography.Text>
      ) : null}
      <Flex align="center" justify="space-between" gap={12} wrap>
        <Button htmlType="button" disabled={saving} onClick={onBack}>
          Back
        </Button>
        <Button type="primary" htmlType="submit" loading={saving} disabled={!canSave}>
          {submitLabel}
        </Button>
        {!canSave ? (
          <Typography.Text type="secondary" className="!text-sm">
            Add at least one exercise in Activities to save.
          </Typography.Text>
        ) : null}
      </Flex>
    </>
  );
}
