import { ArrowRightOutlined } from "@ant-design/icons";
import { Button, Flex, Form, Input, Select, Switch, Typography } from "antd";
import { WeekdayPicker } from "../../components/weekday-picker";
import type { LinkedHabitOption } from "../domain/workout";
import { RoutineCoverField } from "./routine-cover-field";

type RoutineDetailsStepProps = {
  hideCover?: boolean;
  coverUrl?: string | null;
  cover: File | null;
  coverError?: string;
  habits: LinkedHabitOption[];
  submitLabel: string;
  saving: boolean;
  canSave: boolean;
  error?: string;
  onNext: () => void;
  onBack?: () => void;
  onCoverChange: (file: File | null) => void;
  onCoverError: (error?: string) => void;
};

export function RoutineDetailsStep({
  hideCover = false,
  coverUrl,
  cover,
  coverError,
  habits,
  submitLabel,
  saving,
  canSave,
  error,
  onNext,
  onBack,
  onCoverChange,
  onCoverError,
}: RoutineDetailsStepProps) {
  return (
    <>
      <div className="grid items-end gap-x-4 md:grid-cols-2">
        <Form.Item
          name="name"
          label="Routine name"
          rules={[{ required: true, message: "Name is required" }]}
        >
          <Input placeholder="Push" maxLength={80} />
        </Form.Item>
        <div className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#e4d9c4] bg-white/75 px-3.5 py-2">
          <Typography.Text strong className="!text-sm">
            Repeat weekly
          </Typography.Text>
          <Form.Item name="repeats" valuePropName="checked" className="!mb-0">
            <Switch aria-label="Repeat weekly" />
          </Form.Item>
        </div>
      </div>
      {hideCover ? null : (
        <Form.Item label="Cover">
          <RoutineCoverField
            coverUrl={coverUrl}
            file={cover}
            error={coverError}
            onChange={onCoverChange}
            onError={onCoverError}
          />
        </Form.Item>
      )}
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
        <WeekdayPicker />
      </Form.Item>
      {error ? (
        <Typography.Text type="danger" className="!mb-3 !block">
          {error}
        </Typography.Text>
      ) : null}
      <Flex align="center" justify="space-between" gap={8} wrap>
        <Button htmlType="button" disabled={saving} onClick={onBack}>
          Back
        </Button>
        {canSave ? (
          <Flex gap={8} className="flex-1 justify-end sm:flex-none">
            <Button htmlType="button" onClick={onNext}>
              Activities
            </Button>
            <Button type="primary" htmlType="submit" loading={saving}>
              {submitLabel}
            </Button>
          </Flex>
        ) : (
          <Button
            type="primary"
            htmlType="button"
            icon={<ArrowRightOutlined />}
            iconPlacement="end"
            className="flex-1 sm:flex-none"
            onClick={onNext}
          >
            Continue to activities
          </Button>
        )}
      </Flex>
    </>
  );
}
