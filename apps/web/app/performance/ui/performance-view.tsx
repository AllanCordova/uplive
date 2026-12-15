import { App, Card, Flex, Typography } from "antd";
import { useState } from "react";
import type { PerformanceServices } from "../composition";
import type { EnergyBalance, PerformanceSettings } from "../domain/energy-balance";
import type { StrengthProgress } from "../domain/strength-progress";
import { shiftIsoDate } from "../domain/week-range";
import { EnergyWeekCard } from "./energy-week-card";
import { PerformanceProfileForm } from "./performance-profile-form";
import { StrengthCard } from "./strength-card";

type PerformanceViewProps = {
  initialBalance: EnergyBalance;
  initialSettings: PerformanceSettings;
  strength: StrengthProgress;
  todayIso: string;
  services: PerformanceServices;
};

export function PerformanceView({ initialBalance, initialSettings, strength, todayIso, services }: PerformanceViewProps) {
  const { message } = App.useApp();
  const [balance, setBalance] = useState(initialBalance);
  const [settings, setSettings] = useState(initialSettings);
  const [busy, setBusy] = useState(false);

  async function showWeek(from: string) {
    setBusy(true);
    try {
      setBalance(await services.getEnergyBalance(from, shiftIsoDate(from, 6), todayIso));
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not load the week");
    } finally {
      setBusy(false);
    }
  }

  async function saveProfile(values: { sex: PerformanceSettings["sex"]; age_years: number | null; height_cm: number | null }) {
    setBusy(true);
    try {
      const saved = await services.updateSettings({
        sex: values.sex,
        age_years: values.age_years,
        height_cm: values.height_cm,
      });
      setSettings(saved);
      setBalance(await services.getEnergyBalance(balance.from, balance.to, todayIso));
      message.success("Body profile saved");
    } catch (error) {
      message.error(error instanceof Error ? error.message : "Could not save the profile");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Flex vertical gap={24}>
      <Flex vertical gap={4}>
        <Typography.Title level={2} className="!mb-0">
          Performance
        </Typography.Title>
        <Typography.Text type="secondary">
          Energy for the week, and how recent training landed on the body.
        </Typography.Text>
      </Flex>

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(28rem,0.85fr)]">
        <div className="flex flex-col gap-6">
          <EnergyWeekCard
            balance={balance}
            busy={busy}
            onPrevious={() => void showWeek(shiftIsoDate(balance.from, -7))}
            onNext={() => void showWeek(shiftIsoDate(balance.from, 7))}
          />
          <Card title="Body profile" className="shadow-sm">
            <Typography.Paragraph type="secondary">
              Used only for basal calories. Weight comes from the nutrition weigh-in log.
            </Typography.Paragraph>
            <PerformanceProfileForm
              key={`${settings.sex}-${settings.age_years}-${settings.height_cm}`}
              settings={settings}
              busy={busy}
              onSave={saveProfile}
            />
          </Card>
        </div>
        <StrengthCard progress={strength} />
      </div>
    </Flex>
  );
}
