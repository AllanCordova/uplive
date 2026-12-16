import { CalculatorOutlined } from "@ant-design/icons";
import { Alert, Button, Collapse, Flex, Form, InputNumber, Modal, Select, Typography } from "antd";
import { useState } from "react";
import type { NutritionGoal, NutritionGoalInput } from "../domain/nutrition";
import { nutritionGoalInputSchema } from "../domain/nutrition-schemas";
import { MACRO_SPLIT_OPTIONS, macrosForCalories, type MacroSplit } from "../domain/macro-split";
import {
  ACTIVITY_OPTIONS,
  DIRECTION_OPTIONS,
  estimateNutritionTargets,
  type ActivityLevel,
  type BiologicalSex,
  type GoalDirection,
} from "../domain/tdee-calculator";

type NutritionGoalModalProps = {
  open: boolean;
  goal: NutritionGoal;
  onClose: () => void;
  onSave: (input: NutritionGoalInput) => Promise<void>;
};

export function NutritionGoalModal({ open, goal, onClose, onSave }: NutritionGoalModalProps) {
  const [form] = Form.useForm<NutritionGoalInput>();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [sex, setSex] = useState<BiologicalSex>("male");
  const [ageYears, setAgeYears] = useState(28);
  const [weightKg, setWeightKg] = useState(75);
  const [heightCm, setHeightCm] = useState(175);
  const [activity, setActivity] = useState<ActivityLevel>("moderate");
  const [direction, setDirection] = useState<GoalDirection>("maintain");
  const [split, setSplit] = useState<MacroSplit>("balanced");

  function applySplit(next: MacroSplit, calories = Number(form.getFieldValue("calories_target"))) {
    setSplit(next);
    if (!Number.isFinite(calories) || calories <= 0) return;
    form.setFieldsValue(macrosForCalories(calories, next));
  }

  function applyEstimate() {
    const estimated = estimateNutritionTargets({
      sex,
      ageYears,
      weightKg,
      heightCm,
      activity,
      direction,
      split,
    });
    form.setFieldsValue(estimated);
  }

  async function handleFinish(values: NutritionGoalInput) {
    setError(null);
    const parsed = nutritionGoalInputSchema.safeParse({
      calories_target: Math.round(Number(values.calories_target)),
      protein_target_g: Number(values.protein_target_g),
      carbs_target_g: Number(values.carbs_target_g),
      fat_target_g: Number(values.fat_target_g),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check target values");
      return;
    }

    setSaving(true);
    try {
      await onSave(parsed.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save targets");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Daily nutrition targets" open={open} onCancel={onClose} footer={null} destroyOnHidden centered>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        noValidate
        initialValues={{
          calories_target: goal.calories_target,
          protein_target_g: goal.protein_target_g,
          carbs_target_g: goal.carbs_target_g,
          fat_target_g: goal.fat_target_g,
        }}
        onFinish={handleFinish}
        onValuesChange={(changed) => {
          if (changed.calories_target == null) return;
          form.setFieldsValue(macrosForCalories(Number(changed.calories_target), split));
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Form.Item label="Calories (kcal)" name="calories_target">
            <InputNumber min={500} max={15000} className="w-full" size="large" />
          </Form.Item>
          <Form.Item label="Macro split">
            <Select aria-label="Macro split" value={split} options={MACRO_SPLIT_OPTIONS} size="large" onChange={(value) => applySplit(value)} />
          </Form.Item>
          <Form.Item label="Protein (g)" name="protein_target_g">
            <InputNumber min={0} max={1000} className="w-full" size="large" />
          </Form.Item>
          <Form.Item label="Carbs (g)" name="carbs_target_g">
            <InputNumber min={0} max={2000} className="w-full" size="large" />
          </Form.Item>
          <Form.Item label="Fat (g)" name="fat_target_g">
            <InputNumber min={0} max={500} className="w-full" size="large" />
          </Form.Item>
        </div>
        <Typography.Paragraph type="secondary" className="!-mt-2 !mb-4 !text-xs">
          Protein, carbs, and fat follow the calorie target. You can still edit each gram field.
        </Typography.Paragraph>

        <Collapse
          className="!mb-4"
          size="small"
          items={[
            {
              key: "tdee",
              label: (
                <Flex align="center" gap={6}>
                  <CalculatorOutlined />
                  <span>Estimate targets (Mifflin-St Jeor helper)</span>
                </Flex>
              ),
              children: (
                <Flex vertical gap={10}>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={sex}
                      onChange={setSex}
                      options={[
                        { value: "male", label: "Male" },
                        { value: "female", label: "Female" },
                      ]}
                    />
                    <InputNumber
                      value={ageYears}
                      min={14}
                      max={100}
                      addonAfter="yrs"
                      className="w-full"
                      onChange={(value) => value && setAgeYears(value)}
                    />
                    <InputNumber
                      value={weightKg}
                      min={30}
                      max={250}
                      addonAfter="kg"
                      className="w-full"
                      onChange={(value) => value && setWeightKg(value)}
                    />
                    <InputNumber
                      value={heightCm}
                      min={120}
                      max={230}
                      addonAfter="cm"
                      className="w-full"
                      onChange={(value) => value && setHeightCm(value)}
                    />
                  </div>
                  <Select value={activity} onChange={setActivity} options={ACTIVITY_OPTIONS} />
                  <Select value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />
                  <Button type="default" onClick={applyEstimate}>
                    Fill estimated targets
                  </Button>
                  <Typography.Text type="secondary" className="!text-xs">
                    Fills the fields above without saving until you confirm.
                  </Typography.Text>
                </Flex>
              ),
            },
          ]}
        />

        {error ? <Alert type="error" showIcon message={error} className="!mb-4" /> : null}

        <Flex justify="end" gap={8}>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={saving}>
            Save targets
          </Button>
        </Flex>
      </Form>
    </Modal>
  );
}
