import { Spin, Typography } from "antd";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Route } from "./+types/access";
import { authGateway } from "../auth/composition";

export function meta() {
  return [{ title: "upLive — Access" }];
}

export default function AccessRoute({ params }: Route.ComponentProps) {
  const navigate = useNavigate();
  const started = useRef(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    authGateway.redeemAccessLink(params.token)
      .then((user) => {
        navigate(user.email_verified ? "/" : "/verify-email", { replace: true });
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Invalid access link");
      });
  }, [navigate, params.token]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-3 px-4">
      {error ? (
        <>
          <Typography.Text type="danger">{error}</Typography.Text>
          <Link to="/sign-in">Sign in</Link>
        </>
      ) : (
        <Spin size="large" tip="Opening your account…" />
      )}
    </main>
  );
}
