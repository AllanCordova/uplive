import { Button, Form, InputNumber, Select } from "antd";
import { BIOLOGICAL_SEXES, type BiologicalSex, type PerformanceSettings } from "../domain/energy-balance";

type ProfileValues = {
  sex: BiologicalSex | null;
  age_years: number | null;
  height_cm: number | null;
};

type PerformanceProfileFormProps = {
  settings: PerformanceSettings;
  busy: boolean;
  onSave: (values: ProfileValues) => Promise<void>;
};

export function PerformanceProfileForm({ settings, busy, onSave }: PerformanceProfileFormProps) {
  return (
    <Form<ProfileValues>
      layout="vertical"
      requiredMark={false}
      initialValues={{
        sex: settings.sex,
        age_years: settings.age_years,
        height_cm: settings.height_cm,
      }}
      onFinish={(values) => void onSave(values)}
    >
      <Form.Item label="Sex" name="sex">
        <Select
          allowClear
          placeholder="Optional"
          options={BIOLOGICAL_SEXES.map((value) => ({
            value,
            label: value === "male" ? "Male" : "Female",
          }))}
        />
      </Form.Item>
      <div className="grid gap-3 sm:grid-cols-2">
        <Form.Item label="Age" name="age_years">
          <InputNumber min={13} max={100} className="!w-full" />
        </Form.Item>
        <Form.Item label="Height (cm)" name="height_cm">
          <InputNumber min={120} max={230} className="!w-full" />
        </Form.Item>
      </div>
      <Button type="primary" htmlType="submit" loading={busy}>
        Save body profile
      </Button>
    </Form>
  );
}
