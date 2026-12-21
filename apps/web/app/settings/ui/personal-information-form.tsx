import { Alert, Button, Card, Flex, Form, Input, InputNumber, Select, Typography } from "antd";
import { UnsavedChangesModal } from "../../components/unsaved-changes";
import { useUnsavedChanges } from "../../components/use-unsaved-changes";
import type { User } from "../../auth/domain/user";
import type { BodyDetails, PersonalInformationInput } from "../domain/personal-information";

type PersonalInformationFormProps = {
  user: User;
  body: BodyDetails;
  pending: boolean;
  error: string | null;
  onSave: (values: PersonalInformationInput) => Promise<void>;
  onBack: () => void;
};

export function PersonalInformationForm({ user, body, pending, error, onSave, onBack }: PersonalInformationFormProps) {
  const leave = useUnsavedChanges();
  const [form] = Form.useForm<PersonalInformationInput>();

  return (
    <Card>
      <Form<PersonalInformationInput>
        form={form}
        layout="vertical"
        requiredMark={false}
        noValidate
        initialValues={{
          name: user.name,
          email: user.email,
          sex: body.sex,
          age_years: body.age_years,
          height_cm: body.height_cm,
          weight_kg: body.weight_kg,
          current_password: "",
          password: "",
          password_confirmation: "",
        }}
        onFinish={(values) => {
          void onSave(values)
            .then(() => leave.markClean())
            .catch(() => leave.touch());
        }}
        onValuesChange={() => leave.touch()}
      >
        <Form.Item label="Name" name="name">
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item label="Email" name="email" extra="A new email has to be verified again.">
          <Input autoComplete="email" />
        </Form.Item>
        <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
          <Form.Item label="Sex" name="sex">
            <Select
              allowClear
              placeholder="Sex"
              options={[
                { value: "female", label: "Female" },
                { value: "male", label: "Male" },
              ]}
            />
          </Form.Item>
          <Form.Item label="Age" name="age_years">
            <InputNumber min={13} max={100} className="!w-full" addonAfter="years" />
          </Form.Item>
        </div>
        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item label="Height" name="height_cm">
            <InputNumber min={120} max={230} className="!w-full" addonAfter="cm" />
          </Form.Item>
          <Form.Item label="Weight" name="weight_kg" extra="Saved as today's weight. Leave blank to keep the log as it is.">
            <InputNumber min={21} max={400} step={0.1} className="!w-full" addonAfter="kg" />
          </Form.Item>
        </div>
        <Typography.Title level={4} className="!mt-2">
          Password
        </Typography.Title>
        <Typography.Paragraph type="secondary">
          Leave these blank to keep your current password. A new password signs you out.
        </Typography.Paragraph>
        <Form.Item label="Current password" name="current_password">
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Form.Item label="New password" name="password">
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Form.Item label="Confirm password" name="password_confirmation">
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        {error ? (
          <Form.Item>
            <Alert type="error" showIcon message={error} />
          </Form.Item>
        ) : null}
        <Form.Item className="!mb-0">
          <Flex gap={8}>
            <Button htmlType="button" disabled={pending} onClick={() => leave.requestLeave(onBack)}>
              Back
            </Button>
            <Button type="primary" htmlType="submit" loading={pending} block>
              Save
            </Button>
          </Flex>
        </Form.Item>
        <UnsavedChangesModal
          open={leave.open}
          saving={pending}
          onKeep={leave.keepEditing}
          onDiscard={leave.discard}
          onSave={() =>
            void leave.saveAndLeave(async () => {
              await onSave(form.getFieldsValue(true));
              leave.markClean();
            })
          }
        />
      </Form>
    </Card>
  );
}
