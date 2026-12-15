import { useMutation, useQuery } from "@tanstack/react-query";
import { Alert, Button, Card, Flex, Typography } from "antd";
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { authGateway } from "../auth/composition";
import { AuthShell } from "../auth/ui/auth-shell";

export function meta() {
  return [{ title: "upLive — Verify email" }];
}

export default function VerifyEmailRoute() {
  const [params] = useSearchParams();
  const token = params.get("token");

  const verifyQuery = useQuery({
    queryKey: ["auth", "verify-email", token],
    queryFn: () => authGateway.verifyEmail(token as string),
    enabled: Boolean(token),
    retry: false,
    staleTime: Infinity,
  });

  const resendMutation = useMutation({
    mutationKey: ["auth", "resend-verification"],
    mutationFn: () => authGateway.resendVerification(),
  });

  useEffect(() => {
    if (!verifyQuery.isSuccess) return;
    window.location.replace("/");
  }, [verifyQuery.isSuccess]);

  const verifying = Boolean(token) && (verifyQuery.isPending || verifyQuery.isSuccess);
  const verifyError =
    verifyQuery.error instanceof Error
      ? verifyQuery.error.message
      : verifyQuery.isError
        ? "Verification failed"
        : null;
  const resendMessage = resendMutation.isSuccess
    ? "Verification email sent. Check your inbox."
    : null;
  const resendError =
    resendMutation.error instanceof Error
      ? resendMutation.error.message
      : resendMutation.isError
        ? "Could not resend email"
        : null;

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Confirm your address before using the todolist."
      backTo="/sign-in"
    >
      <Card>
        <Flex vertical gap={24}>
          {verifyError && <Alert type="error" showIcon message={verifyError} />}
          {resendError && <Alert type="error" showIcon message={resendError} />}
          {resendMessage && <Alert type="success" showIcon message={resendMessage} />}
          <Typography.Paragraph type="secondary" className="!mb-0">
            {token
              ? verifying
                ? "Confirming your email…"
                : verifyError
                  ? "We could not confirm this link. Request a new one below."
                  : "Confirming your email…"
              : "We sent a verification link to your email. Open it to continue, or resend the message."}
          </Typography.Paragraph>
          {(!token || verifyError) && (
            <Button
              type="primary"
              loading={resendMutation.isPending}
              onClick={() => resendMutation.mutate()}
              block
            >
              Resend verification email
            </Button>
          )}
        </Flex>
      </Card>
    </AuthShell>
  );
}
