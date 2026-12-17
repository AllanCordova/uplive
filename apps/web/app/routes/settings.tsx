import { Flex, Typography } from "antd";
import type { Route } from "./+types/settings";
import { requireVerifiedUser } from "../auth/require-verified-user";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { SettingsHome } from "../settings/ui/settings-home";

export function meta() {
  return [{ title: "upLive — Settings" }];
}

export async function clientLoader() {
  return { user: await requireVerifiedUser() };
}

export default function SettingsRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <Flex vertical gap={8} className="mb-5 md:mb-8">
          <BackButton to="/" label="Back to home" />
          <Typography.Title level={2} className="!mb-0">
            Settings
          </Typography.Title>
          <Typography.Paragraph type="secondary" className="!mb-0">
            Account and personal details.
          </Typography.Paragraph>
        </Flex>
        <SettingsHome />
      </main>
    </div>
  );
}
