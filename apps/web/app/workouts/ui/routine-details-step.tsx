import { Checkbox, Form, Input, Select, Switch } from "antd";
import { WEEKDAY_LABELS, WEEKDAYS } from "../../habits/domain/habit";
import type { LinkedHabitOption } from "../domain/workout";
import { RoutineCoverField } from "./routine-cover-field";

type RoutineDetailsStepProps = {
  coverUrl?: string | null;
  cover: File | null;
  coverError?: string;
  habits: LinkedHabitOption[];
  onCoverChange: (file: File | null) => void;
  onCoverError: (error?: string) => void;
};

export function RoutineDetailsStep({
  coverUrl,
  cover,
  coverError,
  habits,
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
    </>
  );
}
