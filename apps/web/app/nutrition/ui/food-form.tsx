import { Alert, Button, Flex, Form, Input, InputNumber, Select } from "antd";
import { useEffect, useState } from "react";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import { SERVING_UNITS, type Food, type FoodInput } from "../domain/nutrition";
import { foodInputSchema } from "../domain/nutrition-schemas";

type FoodFormProps = {
  initial?: Food;
  submitLabel: string;
  onSubmit: (input: FoodInput) => Promise<void>;
  onCancel?: () => void;
  onBindLeave?: (requestLeave: (leave: () => void) => void) => void;
};

export function FoodForm({ initial, submitLabel, onSubmit, onCancel, onBindLeave }: FoodFormProps) {
  const [form] = Form.useForm<FoodInput>();
  const [error, setError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const leave = useUnsavedChanges();

  useEffect(() => {
    onBindLeave?.(leave.requestLeave);
  }, [leave.requestLeave, onBindLeave]);

  async function handleFinish(values: FoodInput) {
    setError(null);
    setNameError(undefined);
    const parsed = foodInputSchema.safeParse({
      name: values.name ?? "",
      brand: values.brand || null,
      serving_size: Number(values.serving_size),
      serving_unit: values.serving_unit,
      calories: Number(values.calories ?? 0),
      protein_g: Number(values.protein_g ?? 0),
      carbs_g: Number(values.carbs_g ?? 0),
      fat_g: Number(values.fat_g ?? 0),
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "name") setNameError(issue.message);
      }
      setError(parsed.error.issues[0]?.message ?? "Check food values");
      throw new Error("Check food values");
    }

    setSaving(true);
    try {
      leave.markClean();
      await onSubmit({ ...parsed.data, source: initial?.source ?? "custom" });
      if (!initial) form.resetFields();
    } catch (err) {
      leave.touch();
      setError(err instanceof Error ? err.message : "Could not save food");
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
      initialValues={{
        name: initial?.name ?? "",
        brand: initial?.brand ?? "",
        serving_size: initial?.serving_size ?? 100,
        serving_unit: initial?.serving_unit ?? "g",
        calories: initial?.calories ?? 0,
        protein_g: initial?.protein_g ?? 0,
        carbs_g: initial?.carbs_g ?? 0,
        fat_g: initial?.fat_g ?? 0,
      }}
      onFinish={(values) => {
        handleFinish(values).catch(() => undefined);
      }}
      onValuesChange={() => leave.touch()}
    >
      <Form.Item label="Name" name="name" validateStatus={nameError ? "error" : undefined} help={nameError}>
        <Input placeholder="e.g. Grilled Chicken Breast" maxLength={140} />
      </Form.Item>
      <Form.Item label="Brand (optional)" name="brand">
        <Input placeholder="Optional" maxLength={100} />
      </Form.Item>
      <div className="grid grid-cols-2 gap-3">
        <Form.Item label="Serving size" name="serving_size">
          <InputNumber min={0.1} className="w-full" />
        </Form.Item>
        <Form.Item label="Unit" name="serving_unit">
          <Select options={SERVING_UNITS.map((unit) => ({ value: unit, label: unit }))} />
        </Form.Item>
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
        {onCancel ? (
          <Button onClick={() => leave.requestLeave(onCancel)} disabled={saving}>
            Cancel
          </Button>
        ) : null}
        <Button type="primary" htmlType="submit" loading={saving}>
          {submitLabel}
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
