import { Alert, Button, Flex, Form, Input, InputNumber } from "antd";
import { useState } from "react";
import { quickAddEntrySchema } from "../domain/nutrition-schemas";

type QuickAddValues = {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

type QuickAddFormProps = {
  onSubmit: (values: QuickAddValues) => Promise<void>;
  onCancel: () => void;
};

export function QuickAddForm({ onSubmit, onCancel }: QuickAddFormProps) {
  const [form] = Form.useForm<QuickAddValues>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleFinish(values: QuickAddValues) {
    setError(null);
    const parsed = quickAddEntrySchema.safeParse({
      name: values.name ?? "",
      calories: Number(values.calories ?? 0),
      protein_g: Number(values.protein_g ?? 0),
      carbs_g: Number(values.carbs_g ?? 0),
      fat_g: Number(values.fat_g ?? 0),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check values");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(parsed.data);
      form.resetFields();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add entry");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Form
      form={form}
      layout="vertical"
      requiredMark={false}
      noValidate
      initialValues={{ name: "", calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }}
      onFinish={handleFinish}
    >
      <Form.Item label="Description" name="name">
        <Input placeholder="e.g. Restaurant lunch" maxLength={140} />
      </Form.Item>
      <div className="grid grid-cols-2 gap-3">
        <Form.Item label="Calories (kcal)" name="calories">
          <InputNumber min={0} className="w-full" />
        </Form.Item>
        <Form.Item label="Protein (g)" name="protein_g">
          <InputNumber min={0} className="w-full" />
        </Form.Item>
        <Form.Item label="Carbs (g)" name="carbs_g">
          <InputNumber min={0} className="w-full" />
        </Form.Item>
        <Form.Item label="Fat (g)" name="fat_g">
          <InputNumber min={0} className="w-full" />
        </Form.Item>
      </div>
      {error ? <Alert type="error" showIcon message={error} className="!mb-4" /> : null}
      <Flex justify="end" gap={8}>
        <Button onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button type="primary" htmlType="submit" loading={saving}>
          Add entry
        </Button>
      </Flex>
    </Form>
  );
}
