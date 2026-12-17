import { App, Flex, Typography } from "antd";
import { useState } from "react";
import { useNavigate, useRevalidator } from "react-router";
import type { Route } from "./+types/settings-personal-information";
import { requireVerifiedUser } from "../auth/require-verified-user";
import { AppHeader } from "../auth/ui/app-header";
import { BackButton } from "../components/back-button";
import { personalInformationGateway } from "../settings/composition";
import {
  personalInformationSchema,
  toPersonalInformationSave,
  type PersonalInformationInput,
} from "../settings/domain/personal-information";
import { PersonalInformationForm } from "../settings/ui/personal-information-form";

export function meta() {
  return [{ title: "upLive — Personal information" }];
}

function todayIso() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export async function clientLoader() {
  const user = await requireVerifiedUser();
  const body = await personalInformationGateway.loadBody(todayIso());
  return { user, body };
}

export default function PersonalInformationRoute({ loaderData }: Route.ComponentProps) {
  const navigate = useNavigate();
  const revalidator = useRevalidator();
  const { message } = App.useApp();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(values: PersonalInformationInput) {
    setError(null);
    const parsed = personalInformationSchema.safeParse(values);
    if (!parsed.success) {
      const messageText = parsed.error.issues[0]?.message ?? "Check the form";
      setError(messageText);
      throw new Error(messageText);
    }
    setPending(true);
    try {
      const result = await personalInformationGateway.save(toPersonalInformationSave(parsed.data), todayIso());
      if (result.signedOut) {
        message.success("Password updated. Sign in again.");
        navigate("/sign-in");
        return;
      }
      if (!result.emailVerified) {
        message.success("Check your email to verify the new address.");
        navigate("/verify-email");
        return;
      }
      message.success("Saved");
      void revalidator.revalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
      throw err;
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="min-h-dvh uplive-page">
      <AppHeader user={loaderData.user} />
      <main className="mx-auto w-full max-w-3xl px-4 py-5 md:py-10">
        <Flex vertical gap={8} className="mb-5 md:mb-8">
          <BackButton to="/settings" label="Back to settings" />
          <Typography.Title level={2} className="!mb-0">
            Personal information
          </Typography.Title>
        </Flex>
        <PersonalInformationForm
          key={`${loaderData.user.email}-${loaderData.body.weight_kg ?? "none"}`}
          user={loaderData.user}
          body={loaderData.body}
          pending={pending}
          error={error}
          onSave={save}
          onBack={() => navigate("/settings")}
        />
      </main>
    </div>
  );
}
