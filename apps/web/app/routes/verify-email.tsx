import { Alert, Button, Card, Flex, Typography } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { authGateway } from "../auth/composition";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Verify email" }];
}

export default function VerifyEmailRoute() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      setPending(true);
      try {
        await authGateway.verifyEmail(token);
        if (!cancelled) navigate("/");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Verification failed");
        }
      } finally {
        if (!cancelled) setPending(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  async function resend() {
    setError(null);
    setMessage(null);
    setPending(true);
    try {
      await authGateway.resendVerification();
      setMessage("Verification email sent. Check your inbox.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend email");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Confirm your address before using the todolist."
    >
      <Card>
        <Flex vertical gap={24}>
          {error && <Alert type="error" showIcon message={error} />}
          {message && <Alert type="success" showIcon message={message} />}
          <Typography.Paragraph type="secondary" className="!mb-0">
            We sent a verification link to your email. Open it to continue, or resend
            the message.
          </Typography.Paragraph>
          <Button type="primary" loading={pending} onClick={resend} block>
            Resend verification email
          </Button>
          <Typography.Paragraph className="!mb-0" type="secondary">
            <Link to="/sign-in">Back to sign in</Link>
          </Typography.Paragraph>
        </Flex>
      </Card>
    </AuthShell>
  );
}
