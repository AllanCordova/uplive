import { Alert, Button, Flex, Form, Input, InputNumber } from "antd";
import { useEffect, useState } from "react";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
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
  onBindLeave?: (requestLeave: (leave: () => void) => void) => void;
};

export function QuickAddForm({ onSubmit, onCancel, onBindLeave }: QuickAddFormProps) {
  const [form] = Form.useForm<QuickAddValues>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const leave = useUnsavedChanges();

  useEffect(() => {
    onBindLeave?.(leave.requestLeave);
  }, [leave.requestLeave, onBindLeave]);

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
      throw new Error("Check values");
    }

    setSaving(true);
    try {
      leave.markClean();
      await onSubmit(parsed.data);
      form.resetFields();
    } catch (err) {
      leave.touch();
      setError(err instanceof Error ? err.message : "Could not add entry");
      throw err;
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
      onFinish={(values) => {
        handleFinish(values).catch(() => undefined);
      }}
      onValuesChange={() => leave.touch()}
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
        <Button onClick={() => leave.requestLeave(onCancel)} disabled={saving}>
          Cancel
        </Button>
        <Button type="primary" htmlType="submit" loading={saving}>
          Add entry
        </Button>
      </Flex>
      <UnsavedChangesModal
        open={leave.open}
        saving={saving}
        onKeep={leave.keepEditing}
        onDiscard={leave.discard}
        onSave={() => void leave.saveAndLeave(() => handleFinish(form.getFieldsValue(true)))}
      />
    </Form>
  );
}
