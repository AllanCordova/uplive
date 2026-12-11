import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authGateway } from "../auth/composition";
import { resetPasswordSchema } from "../auth/domain/auth-schemas";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Reset password" }];
}

export default function ResetPasswordRoute() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [form] = Form.useForm<{ password: string; password_confirmation: string }>();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFinish(values: {
    password: string;
    password_confirmation: string;
  }) {
    setError(null);
    if (!token) {
      setError("Missing reset token");
      return;
    }
    const parsed = resetPasswordSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as "password" | "password_confirmation",
          errors: [issue.message],
        })),
      );
      return;
    }

    setPending(true);
    try {
      await authGateway.resetPassword({ token, ...parsed.data });
      navigate("/sign-in");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="Choose a new password for your account.">
      <Card>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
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
            <Button type="primary" htmlType="submit" loading={pending} block>
              Update password
            </Button>
          </Form.Item>
        </Form>
        <Typography.Paragraph className="!mb-0 !mt-4" type="secondary">
          <Link to="/sign-in">Back to sign in</Link>
        </Typography.Paragraph>
      </Card>
    </AuthShell>
  );
}
