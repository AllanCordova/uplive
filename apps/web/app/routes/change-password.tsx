import { Alert, Button, Card, Flex, Form, Input, Typography } from "antd";
import { useState } from "react";
import { UnsavedChangesModal } from "../components/unsaved-changes";
import { useUnsavedChanges } from "../components/use-unsaved-changes";
import { Link, redirect, useNavigate } from "react-router";
import { authGateway } from "../auth/composition";
import { changePasswordSchema } from "../auth/domain/auth-schemas";
import type { ChangePasswordInput } from "../auth/domain/user";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Change password" }];
}

export async function clientLoader() {
  try {
    const user = await authGateway.me();
    if (!user.email_verified) throw redirect("/verify-email");
    return { user };
  } catch (error) {
    if (error instanceof Response) throw error;
    throw redirect("/sign-in");
  }
}

export default function ChangePasswordRoute() {
  const navigate = useNavigate();
  const [form] = Form.useForm<ChangePasswordInput>();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const leave = useUnsavedChanges();

  async function handleFinish(values: ChangePasswordInput) {
    setError(null);
    const parsed = changePasswordSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as keyof ChangePasswordInput,
          errors: [issue.message],
        })),
      );
      throw new Error("Check the password");
    }

    setPending(true);
    try {
      await authGateway.changePassword(parsed.data);
      leave.markClean();
      navigate("/sign-in");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change password");
      throw err;
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Change password"
      subtitle="Update your password while signed in."
      backTo="/profile"
    >
      <Card>
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={(values) => {
            handleFinish(values).catch(() => undefined);
          }}
          onValuesChange={() => leave.touch()}
        >
          <Form.Item label="Current password" name="current_password">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item label="New password" name="password">
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item label="Confirm password" name="password_confirmation">
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          {error && (
            <Form.Item>
              <Alert type="error" showIcon message={error} />
            </Form.Item>
          )}
          <Form.Item className="!mb-0">
            <Flex gap={8}>
              <Button htmlType="button" disabled={pending} onClick={() => leave.requestLeave(() => navigate("/profile"))}>
                Back
              </Button>
              <Button type="primary" htmlType="submit" loading={pending} block>
                Save password
              </Button>
            </Flex>
          </Form.Item>
          <UnsavedChangesModal
            open={leave.open}
            saving={pending}
            onKeep={leave.keepEditing}
            onDiscard={leave.discard}
            onSave={() => void leave.saveAndLeave(() => handleFinish(form.getFieldsValue(true)))}
          />
        </Form>
        <Typography.Paragraph className="!mb-0 !mt-4" type="secondary">
          <Link to="/forgot-password">Forgot password?</Link>
        </Typography.Paragraph>
      </Card>
    </AuthShell>
  );
}
