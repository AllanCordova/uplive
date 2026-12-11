import { Alert, Button, Card, Form, Input, Typography } from "antd";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { authGateway } from "../auth/composition";
import { signInSchema } from "../auth/domain/auth-schemas";
import type { SignInInput } from "../auth/domain/user";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Sign in" }];
}

export default function SignInRoute() {
  const navigate = useNavigate();
  const [form] = Form.useForm<SignInInput>();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFinish(values: SignInInput) {
    setError(null);
    const parsed = signInSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields(
        parsed.error.issues.map((issue) => ({
          name: issue.path[0] as keyof SignInInput,
          errors: [issue.message],
        })),
      );
      return;
    }

    setPending(true);
    try {
      const user = await authGateway.signIn(parsed.data);
      navigate(user.email_verified ? "/" : "/verify-email");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Welcome back to your todolist.">
      <Card>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
          <Form.Item label="Email" name="email">
            <Input autoComplete="email" />
          </Form.Item>
          <Form.Item label="Password" name="password">
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          {error && (
            <Form.Item>
              <Alert type="error" showIcon message={error} />
            </Form.Item>
          )}
          <Form.Item className="!mb-0">
            <Button type="primary" htmlType="submit" loading={pending} block>
              Sign in
            </Button>
          </Form.Item>
        </Form>
        <Typography.Paragraph className="!mb-0 !mt-4" type="secondary">
          <Link to="/forgot-password">Forgot password?</Link>
          {" · "}
          <Link to="/sign-up">Create account</Link>
        </Typography.Paragraph>
      </Card>
    </AuthShell>
  );
}
