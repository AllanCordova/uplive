import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Alert, App, Button, Card, Flex, Typography } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import type { PerformanceServices } from "../composition";
import type { EnergyBalance, PerformanceSettings } from "../domain/energy-balance";
import type { StrengthProgress } from "../domain/strength-progress";
import { shiftIsoDate } from "../domain/week-range";
import { EnergyBalanceChart } from "./energy-balance-chart";
import { PerformanceProfileForm } from "./performance-profile-form";
import { StrengthCard } from "./strength-card";

type PerformanceViewProps = {
  initialBalance: EnergyBalance;
  initialSettings: PerformanceSettings;
  strength: StrengthProgress;
  todayIso: string;
  services: PerformanceServices;
};

function balanceLabel(kcal: number) {
  const amount = Math.abs(kcal).toLocaleString();
  return kcal >= 0 ? `${amount} kcal estimated surplus` : `${amount} kcal estimated deficit`;
}

export function PerformanceView({ initialBalance, initialSettings, strength, todayIso, services }: PerformanceViewProps) {
  const { message } = App.useApp();
  const [balance, setBalance] = useState(initialBalance);
  const [settings, setSettings] = useState(initialSettings);
  const [busy, setBusy] = useState(false);
  const missingWeight = balance.days.some((day) => day.workout_note === "missing_weight");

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
    <Flex vertical gap={20}>
      <Flex vertical gap={4}>
        <Typography.Title level={2} className="!mb-0">
          Performance
        </Typography.Title>
        <Typography.Text type="secondary">
          Estimated calories eaten versus calories spent. These numbers are estimates, not a measurement.
        </Typography.Text>
      </Flex>

      <Card className="shadow-sm">
        <Flex align="center" justify="space-between" gap={12} className="!mb-4">
          <Button icon={<LeftOutlined />} aria-label="Previous week" disabled={busy} onClick={() => void showWeek(shiftIsoDate(balance.from, -7))} />
          <Typography.Text strong className="tabular-nums">
            {balance.from} – {balance.to}
          </Typography.Text>
          <Button icon={<RightOutlined />} aria-label="Next week" disabled={busy} onClick={() => void showWeek(shiftIsoDate(balance.from, 7))} />
        </Flex>
        <Flex gap={16} wrap className="!mb-4 tabular-nums">
          <Typography.Text>{balance.eaten_kcal.toLocaleString()} eaten</Typography.Text>
          <Typography.Text>{balance.spent_kcal.toLocaleString()} spent</Typography.Text>
          <Typography.Text strong>{balanceLabel(balance.balance_kcal)}</Typography.Text>
        </Flex>
        <EnergyBalanceChart days={balance.days} />
        {balance.notes.includes("missing_body_profile") ? (
          <Alert className="!mt-4" type="info" showIcon title="Basal calories are hidden until sex, age, and height are saved." />
        ) : null}
        {missingWeight ? (
          <Alert className="!mt-4" type="info" showIcon title="Workout calories were skipped on days with no body weight." />
        ) : null}
        <Typography.Paragraph type="secondary" className="!mb-0 !mt-4 !text-xs">
          Adding workout calories to today’s target is optional and starts off.{" "}
          <Link to="/nutrition">Choose it in Nutrition</Link>. It does not change the saved calorie goal.
        </Typography.Paragraph>
      </Card>

      <StrengthCard progress={strength} />

      <Card title="Body profile" className="shadow-sm">
        <Typography.Paragraph type="secondary">
          Used only for basal calories. Weight comes from the nutrition weigh-in log.
        </Typography.Paragraph>
        <PerformanceProfileForm key={`${settings.sex}-${settings.age_years}-${settings.height_cm}`} settings={settings} busy={busy} onSave={saveProfile} />
      </Card>
    </Flex>
  );
}
