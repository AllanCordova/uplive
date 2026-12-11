import { Alert, Button, Form, Input, Space } from "antd";
import { useState } from "react";
import { taskInputSchema } from "../domain/task-input-schema";
import type { TaskInput } from "../domain/task";

type FieldErrors = Partial<Record<keyof TaskInput, string>>;

type TaskFormProps = {
  initial?: TaskInput;
  submitLabel: string;
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel?: () => void;
};

export function TaskForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [form] = Form.useForm<TaskInput>();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFinish(values: TaskInput) {
    setFormError(null);
    const parsed = taskInputSchema.safeParse(values);
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "title" || key === "description") {
          next[key] ??= issue.message;
        }
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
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
      }}
      onFinish={handleFinish}
      onValuesChange={(changed) => {
        const key = Object.keys(changed)[0] as keyof TaskInput | undefined;
        if (key && fieldErrors[key]) {
          setFieldErrors((current) => ({ ...current, [key]: undefined }));
        }
      }}
    >
      <Form.Item
        label="Title"
        name="title"
        validateStatus={fieldErrors.title ? "error" : undefined}
        help={fieldErrors.title}
      >
        <Input placeholder="What needs doing?" maxLength={120} />
      </Form.Item>

      <Form.Item
        label="Description"
        name="description"
        validateStatus={fieldErrors.description ? "error" : undefined}
        help={fieldErrors.description}
      >
        <Input.TextArea
          placeholder="Notes (optional)"
          rows={3}
          maxLength={2000}
          showCount
        />
      </Form.Item>

      {formError && (
        <Alert className="mb-4" type="error" showIcon message={formError} />
      )}

      <Space>
        <Button type="primary" htmlType="submit" loading={pending}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button onClick={onCancel} disabled={pending}>
            Cancel
          </Button>
        )}
      </Space>
    </Form>
  );
}
