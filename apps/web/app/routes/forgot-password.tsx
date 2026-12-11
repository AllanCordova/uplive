import { Alert, Button, Card, Form, Input } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router";
import { authGateway } from "../auth/composition";
import { forgotPasswordSchema } from "../auth/domain/auth-schemas";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Forgot password" }];
}

export default function ForgotPasswordRoute() {
  const navigate = useNavigate();
  const [form] = Form.useForm<{ email: string }>();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleFinish(values: { email: string }) {
    setError(null);
    setMessage(null);
    const parsed = forgotPasswordSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields([
        { name: "email", errors: [parsed.error.issues[0]?.message ?? "Invalid email"] },
      ]);
      return;
    }

    setPending(true);
    try {
      const text = await authGateway.requestPasswordReset(parsed.data.email);
      setMessage(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setPending(false);
    }
  }

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/sign-in");
  }

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email and we will send a password reset link."
      onBack={handleBack}
    >
      <Card>
        <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
          <Form.Item label="Email" name="email">
            <Input autoComplete="email" />
          </Form.Item>
          {(error || message) && (
            <Form.Item>
              {error && <Alert type="error" showIcon message={error} />}
              {message && <Alert type="success" showIcon message={message} />}
            </Form.Item>
          )}
          <Form.Item className="!mb-0">
            <Button type="primary" htmlType="submit" loading={pending} block>
              Send reset link
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </AuthShell>
  );
}
