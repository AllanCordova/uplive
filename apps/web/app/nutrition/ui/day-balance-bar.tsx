import { Button, Flex, InputNumber, Progress, Select, Typography } from "antd";
import { useState } from "react";
import { dayBalance, type DayBalance } from "../domain/day-balance";
import type { BodyProfileInput } from "../domain/nutrition";

type DayBalanceBarProps = {
  eaten: number;
  basalKcal: number | null;
  workoutKcal: number;
  workoutNote: string | null;
  profileComplete: boolean;
  onSaveBodyProfile?: (input: BodyProfileInput) => Promise<void>;
};

type ResolvedBalance = Extract<DayBalance, { kcal: number }>;

export function DayBalanceBar({
  eaten,
  basalKcal,
  workoutKcal,
  workoutNote,
  profileComplete,
  onSaveBodyProfile,
}: DayBalanceBarProps) {
  const balance = dayBalance({ eaten, basalKcal, workoutKcal, workoutNote, profileComplete });

  return (
    <div className="mt-5">
      {balance.kind === "need_profile" ? <ProfilePrompt onSave={onSaveBodyProfile} /> : null}
      {balance.kind === "need_weight" ? <WeightPrompt /> : null}
      {balance.kind === "deficit" || balance.kind === "surplus" || balance.kind === "even" ? (
        <BalanceReadout balance={balance} />
      ) : null}
    </div>
  );
}

function BalanceReadout({ balance }: { balance: ResolvedBalance }) {
  const spent = balance.resting + balance.exercise;
  const percent = spent > 0 ? Math.min(100, Math.round((balance.eaten / spent) * 100)) : 0;
  const title =
    balance.kind === "deficit"
      ? `${balance.kcal} kcal deficit`
      : balance.kind === "surplus"
        ? `${balance.kcal} kcal surplus`
        : "Even for the day";
  const basis =
    balance.exercise > 0
      ? `Eaten ${balance.eaten} · resting ${balance.resting} + exercise ${balance.exercise}`
      : `Eaten ${balance.eaten} · resting ${balance.resting}`;

  return (
    <Flex vertical gap={4}>
      <Flex align="baseline" justify="space-between" gap={8}>
        <Typography.Text strong className="!text-xs uppercase tracking-wide !text-[#64748b]">
          Day balance
        </Typography.Text>
        <Typography.Text className="!text-xs tabular-nums !text-[#0f172a]">
          <strong>{title}</strong>
        </Typography.Text>
      </Flex>
      <Progress
        percent={percent}
        showInfo={false}
        size="small"
        strokeColor={balance.kind === "surplus" ? "#b45309" : "#8a6232"}
        railColor="#e2e8f0"
        aria-label={title}
      />
      <Typography.Text type="secondary" className="!text-xs">
        {balance.exerciseKnown ? basis : `${basis}. Exercise kcal needs a logged weight.`}
      </Typography.Text>
    </Flex>
  );
}

function WeightPrompt() {
  return (
    <Flex vertical gap={4}>
      <Typography.Text strong className="!text-xs uppercase tracking-wide !text-[#64748b]">
        Day balance
      </Typography.Text>
      <Typography.Text className="!text-sm">
        Log a weight to estimate today’s deficit or surplus from resting burn and exercise.
      </Typography.Text>
    </Flex>
  );
}

function ProfilePrompt({ onSave }: { onSave?: (input: BodyProfileInput) => Promise<void> }) {
  const [sex, setSex] = useState<"male" | "female">("male");
  const [ageYears, setAgeYears] = useState<number | null>(30);
  const [heightCm, setHeightCm] = useState<number | null>(175);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!onSave || ageYears == null || heightCm == null) return;
    if (ageYears < 13 || ageYears > 100 || heightCm < 120 || heightCm > 230) {
      setError("Age must be 13–100 and height 120–230 cm.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({ sex, age_years: ageYears, height_cm: heightCm });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save resting burn");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Flex vertical gap={8}>
      <Typography.Text strong className="!text-xs uppercase tracking-wide !text-[#64748b]">
        Day balance
      </Typography.Text>
      <Typography.Text className="!text-sm">
        Resting burn needs sex, age, and height. Log a weight so exercise kcal can be added too.
      </Typography.Text>
      <Flex gap={8} wrap>
        <Select
          aria-label="Sex"
          value={sex}
          className="min-w-28"
          options={[
            { value: "male", label: "Male" },
            { value: "female", label: "Female" },
          ]}
          onChange={setSex}
        />
        <InputNumber aria-label="Age" min={13} max={100} value={ageYears} addonAfter="yrs" onChange={setAgeYears} />
        <InputNumber
          aria-label="Height"
          min={120}
          max={230}
          value={heightCm}
          addonAfter="cm"
          onChange={setHeightCm}
        />
        <Button disabled={!onSave} loading={saving} onClick={() => void save()}>
          Save resting burn
        </Button>
      </Flex>
      {error ? <Typography.Text type="danger">{error}</Typography.Text> : null}
    </Flex>
  );
}
