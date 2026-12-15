import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Flex, Typography } from "antd";
import { Link } from "react-router";
import type { EnergyBalance } from "../domain/energy-balance";
import { EnergyBalanceChart } from "./energy-balance-chart";

type EnergyWeekCardProps = {
  balance: EnergyBalance;
  busy: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

function balanceLabel(kcal: number) {
  const amount = Math.abs(kcal).toLocaleString();
  return kcal >= 0 ? `${amount} kcal estimated surplus` : `${amount} kcal estimated deficit`;
}

export function EnergyWeekCard({ balance, busy, onPrevious, onNext }: EnergyWeekCardProps) {
  const missingWeight = balance.days.some((day) => day.workout_note === "missing_weight");

  return (
    <Card className="shadow-sm" title="Energy">
      <Flex align="center" justify="space-between" gap={12} className="!mb-4">
        <Button icon={<LeftOutlined />} aria-label="Previous week" disabled={busy} onClick={onPrevious} />
        <Typography.Text strong className="tabular-nums">
          {balance.from} – {balance.to}
        </Typography.Text>
        <Button icon={<RightOutlined />} aria-label="Next week" disabled={busy} onClick={onNext} />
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
        Adding workout calories to today’s target is optional and starts off. <Link to="/nutrition">Choose it in Nutrition</Link>.
        It does not change the saved calorie goal.
      </Typography.Paragraph>
    </Card>
  );
}
