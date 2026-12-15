import { Alert, Button, Checkbox, Form, Input, InputNumber, Select, Space, Typography } from "antd";
import { useState } from "react";
import { TaskColorPicker } from "../../tasks/ui/task-color-picker";
import { habitInputSchema } from "../domain/habit-input-schema";
import type { HabitCategory, HabitColor, HabitInput, Weekday } from "../domain/habit";
import { HABIT_CATEGORIES, HABIT_CATEGORY_LABELS, WEEKDAY_LABELS, WEEKDAYS } from "../domain/habit";

type FormValues = {
  title: string;
  description?: string;
  color?: HabitColor;
  category?: HabitCategory;
  schedule_days?: Weekday[];
  target_per_day?: number;
};

type HabitFormProps = {
  initial?: HabitInput;
  submitLabel: string;
  onSubmit: (input: HabitInput) => Promise<void>;
  onCancel?: () => void;
};

export function HabitForm({ initial, submitLabel, onSubmit, onCancel }: HabitFormProps) {
  const [form] = Form.useForm<FormValues>();
  const [formError, setFormError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string>();
  const [daysError, setDaysError] = useState<string>();
  const [pending, setPending] = useState(false);

  async function handleFinish(values: FormValues) {
    setFormError(null);
    const parsed = habitInputSchema.safeParse({
      title: values.title,
      description: values.description,
      color: values.color ?? "none",
      category: values.category ?? "general",
      schedule_days: values.schedule_days ?? [],
      target_per_day: values.target_per_day ?? 1,
      archived: initial?.archived,
    });
    if (!parsed.success) {
      setTitleError(undefined);
      setDaysError(undefined);
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "title") setTitleError(issue.message);
        if (issue.path[0] === "schedule_days") setDaysError(issue.message);
      }
      return;
    }
    setPending(true);
    try {
      await onSubmit(parsed.data);
      if (!initial) form.resetFields();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      initialValues={{
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        color: initial?.color ?? "none",
        category: initial?.category ?? "general",
        schedule_days: initial?.schedule_days ?? [1, 2, 3, 4, 5],
        target_per_day: initial?.target_per_day ?? 1,
      }}
      onFinish={handleFinish}
    >
      <Form.Item label="Title" name="title" validateStatus={titleError ? "error" : undefined} help={titleError}>
        <Input placeholder="e.g. Drink water" maxLength={120} size="large" />
      </Form.Item>
      <Form.Item label="Notes" name="description">
        <Input.TextArea rows={2} maxLength={2000} placeholder="Optional" />
      </Form.Item>
      <Form.Item
        label="Schedule"
        name="schedule_days"
        validateStatus={daysError ? "error" : undefined}
        help={daysError ?? "Choose the days this habit repeats."}
      >
        <Checkbox.Group
          options={WEEKDAYS.map((day) => ({ label: WEEKDAY_LABELS[day], value: day }))}
        />
      </Form.Item>
      <Form.Item label="Times per day" name="target_per_day">
        <InputNumber min={1} max={50} className="w-full" size="large" />
      </Form.Item>
      <Form.Item label="Category" name="category">
        <Select
          size="large"
          options={HABIT_CATEGORIES.map((category) => ({
            value: category,
            label: HABIT_CATEGORY_LABELS[category],
          }))}
        />
      </Form.Item>
      <Form.Item label="Color" name="color">
        <TaskColorPicker />
      </Form.Item>
      {formError && <Alert className="mb-4" type="error" showIcon message={formError} />}
      <Space>
        <Button type="primary" htmlType="submit" loading={pending} size="large">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} disabled={pending} size="large">
            Cancel
          </Button>
        )}
      </Space>
      <Typography.Paragraph type="secondary" className="!mb-0 !mt-3 !text-xs">
        Streaks count only on scheduled days you complete.
      </Typography.Paragraph>
    </Form>
  );
}
