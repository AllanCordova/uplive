import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { authGateway } from "../auth/composition";
import { signUpSchema } from "../auth/domain/auth-schemas";
import type { SignUpInput } from "../auth/domain/user";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Sign up" }];
}

export default function SignUpRoute() {
  const navigate = useNavigate();
  const [form] = Form.useForm<SignUpInput>();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFinish(values: SignUpInput) {
    setError(null);
    const parsed = signUpSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as keyof SignUpInput,
          errors: [issue.message],
        })),
      );
      return;
    }

    setPending(true);
    try {
      await authGateway.signUp(parsed.data);
      navigate("/verify-email");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell title="Create account" subtitle="Join upLive to manage your todolist.">
      <Card>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
          <Form.Item label="Name" name="name">
            <Input autoComplete="name" />
          </Form.Item>
          <Form.Item label="Email" name="email">
            <Input autoComplete="email" />
          </Form.Item>
          <Form.Item label="Password" name="password">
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
              Sign up
            </Button>
          </Form.Item>
        </Form>
        <Typography.Paragraph className="!mb-0 !mt-4" type="secondary">
          Already have an account? <Link to="/sign-in">Sign in</Link>
        </Typography.Paragraph>
      </Card>
    </AuthShell>
  );
}
