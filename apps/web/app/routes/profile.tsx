import { DeleteOutlined, LockOutlined, MailOutlined, UserOutlined } from "@ant-design/icons";
import { App, Button, Card, Flex, Typography } from "antd";
import { useState } from "react";
import { Link, redirect, useNavigate } from "react-router";
import type { Route } from "./+types/profile";
import { authGateway } from "../auth/composition";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";

export function meta() {
  return [{ title: "upLive — Profile" }];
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

export default function ProfileRoute({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData;
  const { modal, message } = App.useApp();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);

  function confirmDeleteAccount() {
    modal.confirm({
      title: "Delete your account?",
      content:
        "This permanently removes your account and signs you out. This cannot be undone.",
      okText: "Delete account",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        setDeleting(true);
        try {
          await authGateway.deleteAccount();
          message.success("Account deleted");
          navigate("/sign-in");
        } catch (err) {
          message.error(err instanceof Error ? err.message : "Could not delete account");
          throw err;
        } finally {
          setDeleting(false);
        }
      },
    });
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <Flex vertical gap={8} className="mb-5 md:mb-8">
          <BackButton to="/" label="Back to home" />
          <Typography.Title level={2} className="!mb-0">
            Profile
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Your account details and security settings.
          </Typography.Paragraph>
        </Flex>
        <Card>
          <Flex vertical gap={24}>
            <Link to="/settings/personal-information">
              <Button type="primary">Edit personal information</Button>
            </Link>
            <Flex align="center" gap={12}>
              <UserOutlined className="text-[rgba(0,0,0,0.45)]" />
              <Flex vertical gap={0}>
                <Typography.Text type="secondary">Name</Typography.Text>
                <Typography.Text strong>{user.name}</Typography.Text>
              </Flex>
            </Flex>
            <Flex align="center" gap={12}>
              <MailOutlined className="text-[rgba(0,0,0,0.45)]" />
              <Flex vertical gap={0}>
                <Typography.Text type="secondary">Email</Typography.Text>
                <Typography.Text strong>{user.email}</Typography.Text>
              </Flex>
            </Flex>
            <Flex align="center" gap={12}>
              <LockOutlined className="text-[rgba(0,0,0,0.45)]" />
              <Flex vertical gap={4} className="min-w-0 flex-1">
                <Typography.Text type="secondary">Password</Typography.Text>
                <Flex gap={12} wrap>
                  <Link to="/change-password">
                    <Button type="primary">Change password</Button>
                  </Link>
                  <Link to="/forgot-password">
                    <Button>Forgot password</Button>
                  </Link>
                </Flex>
              </Flex>
            </Flex>
            <Flex align="flex-start" gap={12}>
              <DeleteOutlined className="mt-1 text-[#ff4d4f]" />
              <Flex vertical gap={8} className="min-w-0 flex-1">
                <Typography.Text type="secondary">Danger zone</Typography.Text>
                <Typography.Paragraph type="secondary" className="!mb-0">
                  Permanently delete your account and all associated sessions.
                </Typography.Paragraph>
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  loading={deleting}
                  onClick={confirmDeleteAccount}
                >
                  Delete account
                </Button>
              </Flex>
            </Flex>
          </Flex>
        </Card>
      </main>
    </div>
  );
}
