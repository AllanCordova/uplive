import type { Route } from "./+types/settings";
import { requireVerifiedUser } from "../auth/require-verified-user";
import { AppHeader } from "../auth/ui/app-header";
import { PageHeader } from "../components/page-header";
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
        <PageHeader
          back={{ to: "/", label: "Back to home" }}
          title="Settings"
          subtitle="Account and personal details."
        />
        <SettingsHome />
      </main>
    </div>
  );
}
