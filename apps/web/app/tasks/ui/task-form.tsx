import {
  Alert,
  Button,
  DatePicker,
  Form,
  Input,
  Select,
  Space,
  Switch,
  Typography,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useEffect, useState } from "react";
import { ClockTimePicker } from "../../components/clock-time-picker";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import { taskInputSchema } from "../domain/task-input-schema";
import type { TaskColor, TaskInput, TaskPriority } from "../domain/task";
import { TASK_PRIORITIES } from "../domain/task";
import { TaskColorPicker } from "./task-color-picker";

type FormValues = {
  title: string;
  description?: string;
  due_date?: Dayjs | null;
  due_time?: Dayjs | null;
  priority?: TaskPriority;
  starred?: boolean;
  color?: TaskColor;
};

type FieldErrors = Partial<Record<keyof TaskInput, string>>;

type TaskFormProps = {
  initial?: TaskInput;
  submitLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel?: () => void;
  onBindLeave?: (requestLeave: (leave: () => void) => void) => void;
};

const priorityOptions = TASK_PRIORITIES.map((value) => ({
  value,
  label: value === "none" ? "No priority" : value[0].toUpperCase() + value.slice(1),
}));

function combineDueAt(date?: Dayjs | null, time?: Dayjs | null): string | null {
  if (!date) return null;
  const withTime = time
    ? date.hour(time.hour()).minute(time.minute()).second(0).millisecond(0)
    : date.startOf("day");
  return withTime.toISOString();
}

export function TaskForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  onBindLeave,
}: TaskFormProps) {
  const [form] = Form.useForm<FormValues>();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const leave = useUnsavedChanges();

  useEffect(() => {
    onBindLeave?.(leave.requestLeave);
  }, [leave.requestLeave, onBindLeave]);
  const initialDue = initial?.due_at ? dayjs(initial.due_at) : null;

  async function handleFinish(values: FormValues) {
    setFormError(null);
    const payload: TaskInput = {
      title: values.title,
      description: values.description,
      due_at: combineDueAt(values.due_date, values.due_time),
      priority: values.priority ?? "none",
      starred: values.starred ?? false,
      color: values.color ?? "none",
      status: initial?.status,
    };
    const parsed = taskInputSchema.safeParse(payload);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "title" || key === "description" || key === "due_at" || key === "priority") {
          next[key] ??= issue.message;
        }
      }
      setFieldErrors(next);
      throw new Error("Check the task");
    }

    setFieldErrors({});
    setPending(true);
    try {
      leave.markClean();
      await onSubmit(parsed.data);
      if (!initial) form.resetFields();
    } catch (err) {
      leave.touch();
      setFormError(err instanceof Error ? err.message : "Something went wrong");
      throw err;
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
        due_date: initialDue,
        due_time: initialDue,
        priority: initial?.priority ?? "none",
        starred: initial?.starred ?? false,
        color: initial?.color ?? "none",
      }}
      onFinish={(values) => {
        handleFinish(values).catch(() => undefined);
      }}
      onValuesChange={(changed) => {
        leave.touch();
        if (changed.due_date !== undefined || changed.due_time !== undefined) {
          setFieldErrors((current) => ({ ...current, due_at: undefined }));
        }
        const key = Object.keys(changed)[0] as keyof TaskInput | undefined;
        if (key && fieldErrors[key]) {
          setFieldErrors((current) => ({ ...current, [key]: undefined }));
        }
      }}
    >
      <Form.Item label="Title" name="title" validateStatus={fieldErrors.title ? "error" : undefined} help={fieldErrors.title}>
        <Input placeholder="What needs doing?" maxLength={120} size="large" />
      </Form.Item>

      <Form.Item label="Notes" name="description" validateStatus={fieldErrors.description ? "error" : undefined} help={fieldErrors.description}>
        <Input.TextArea placeholder="Optional details" rows={2} maxLength={2000} showCount />
      </Form.Item>

      <Form.Item label="Due date" name="due_date" validateStatus={fieldErrors.due_at ? "error" : undefined} help={fieldErrors.due_at}>
        <DatePicker className="w-full" size="large" placeholder="Pick a day" />
      </Form.Item>

      <Form.Item
        label="Due time"
        name="due_time"
        extra={<Typography.Text type="secondary">Optional — click the field to open the clock.</Typography.Text>}
      >
        <ClockTimePicker />
      </Form.Item>

      <Form.Item label="Priority" name="priority">
        <Select options={priorityOptions} size="large" />
      </Form.Item>

      <Form.Item label="Background color" name="color">
        <TaskColorPicker />
      </Form.Item>

      <Form.Item label="Mark as important" name="starred" valuePropName="checked" extra="Pin with a star for quick filtering.">
        <Switch />
      </Form.Item>

      {formError && <Alert className="mb-4" type="error" showIcon message={formError} />}

      <Space>
        <Button type="primary" htmlType="submit" loading={pending} size="large">
          {submitLabel}
        </Button>
        {onCancel && (
          <Button onClick={() => leave.requestLeave(onCancel)} disabled={pending} size="large">
            Cancel
          </Button>
        )}
      </Space>
      <UnsavedChangesModal
        open={leave.open}
        saving={pending}
        onKeep={leave.keepEditing}
        onDiscard={leave.discard}
        onSave={() => void leave.saveAndLeave(() => handleFinish(form.getFieldsValue(true)))}
      />
    </Form>
  );
}
