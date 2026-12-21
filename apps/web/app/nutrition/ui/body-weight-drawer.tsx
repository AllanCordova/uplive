import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Alert, Button, Drawer, Empty, Flex, Input, InputNumber, Popconfirm, Typography } from "antd";
import { useState } from "react";
import {
  bodyWeightInputSchema,
  type AdaptiveSuggestion,
  type BodyWeightInput,
  type BodyWeightLog,
} from "../domain/body-weight";
import type { NutritionGoalInput } from "../domain/nutrition";
import { AdaptiveCheckinCard } from "./adaptive-checkin-card";
import { WeightTrendChart } from "./weight-trend-chart";

type BodyWeightDrawerProps = {
  open: boolean;
  defaultDate: string;
  logs: BodyWeightLog[];
  suggestion: AdaptiveSuggestion | null;
  onClose: () => void;
  onUpsertWeight: (date: string, input: BodyWeightInput) => Promise<void>;
  onDeleteWeight: (date: string) => Promise<void>;
  onUpdateGoal: (input: NutritionGoalInput) => Promise<void>;
};

export function BodyWeightDrawer({
  open,
  defaultDate,
  logs,
  suggestion,
  onClose,
  onUpsertWeight,
  onDeleteWeight,
  onUpdateGoal,
}: BodyWeightDrawerProps) {
  const latest = logs.length > 0 ? logs[logs.length - 1] : null;
  const [date, setDate] = useState(defaultDate);
  const [weightKg, setWeightKg] = useState<number>(latest?.weight_kg ?? 75);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    const parsed = bodyWeightInputSchema.safeParse({
      occurred_on: date,
      weight_kg: weightKg,
      notes: notes.trim() || null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check weight fields");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onUpsertWeight(parsed.data.occurred_on, {
        weight_kg: parsed.data.weight_kg,
        notes: parsed.data.notes ?? null,
      });
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save weight");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Drawer title="Weight & adaptive check-in" open={open} onClose={onClose} size="large" destroyOnHidden>
      <Flex vertical gap={16}>
        {error ? <Alert type="error" showIcon message={error} /> : null}

        <div className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3.5">
          <Typography.Text strong className="!mb-2.5 !block !text-sm">
            Log weigh-in
          </Typography.Text>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <Input type="date" value={date} aria-label="Weigh-in date" onChange={(e) => setDate(e.target.value)} />
            <InputNumber
              min={20.1}
              max={400}
              step={0.1}
              value={weightKg}
              suffix="kg"
              className="!w-full"
              aria-label="Body weight in kg"
              onChange={(value) => setWeightKg(Number(value) || 0)}
            />
            <Button type="primary" loading={saving} onClick={() => void handleSave()}>
              Save weight
            </Button>
          </div>
          <Input
            placeholder="Optional note (e.g. morning fasted)"
            value={notes}
            className="!mt-2.5"
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {latest ? (
          <div className="grid grid-cols-3 gap-2 tabular-nums sm:gap-2.5">
            <div className="rounded-xl border border-slate-900/[0.06] bg-white p-2.5 sm:p-3">
              <Typography.Text type="secondary" className="!block !text-[11px]">
                Latest scale
              </Typography.Text>
              <Typography.Text strong className="!text-sm !font-bold !text-[#0f172a] sm:!text-base">
                {latest.weight_kg.toFixed(1)} kg
              </Typography.Text>
            </div>
            <div className="rounded-xl border border-slate-900/[0.06] bg-white p-2.5 sm:p-3">
              <Typography.Text type="secondary" className="!block !text-[11px]">
                Smoothed trend
              </Typography.Text>
              <Typography.Text strong className="!text-sm !font-bold !text-[#8a6232] sm:!text-base">
                {(latest.trend_kg ?? latest.weight_kg).toFixed(1)} kg
              </Typography.Text>
            </div>
            <div className="rounded-xl border border-slate-900/[0.06] bg-white p-2.5 sm:p-3">
              <Typography.Text type="secondary" className="!block !text-[11px]">
                Vs. trend
              </Typography.Text>
              <Typography.Text strong className="!text-sm !text-[#0f172a] sm:!text-base">
                {(latest.delta_from_trend_kg ?? 0) >= 0 ? "+" : ""}
                {(latest.delta_from_trend_kg ?? 0).toFixed(2)} kg
              </Typography.Text>
            </div>
          </div>
        ) : null}

        <WeightTrendChart logs={logs} />

        {suggestion ? (
          <AdaptiveCheckinCard suggestion={suggestion} onUpdateGoal={onUpdateGoal} />
        ) : null}

        <Flex vertical gap={8}>
          <Typography.Text strong className="!text-sm">
            Recent weigh-ins
          </Typography.Text>
          {logs.length === 0 ? (
            <Empty description="No weigh-ins logged yet." />
          ) : (
            [...logs]
              .reverse()
              .slice(0, 14)
              .map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/[0.05] bg-[#f8fafc] px-3 py-2"
                >
                  <div className="min-w-0">
                    <Typography.Text strong className="!text-sm tabular-nums">
                      {log.occurred_on} · {log.weight_kg.toFixed(1)} kg
                    </Typography.Text>
                    <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                      Trend {(log.trend_kg ?? log.weight_kg).toFixed(1)} kg
                      {log.notes ? ` · ${log.notes}` : ""}
                    </Typography.Text>
                  </div>
                  <Flex align="center" gap={4}>
                    <Button
                      size="small"
                      type="text"
                      icon={<EditOutlined />}
                      aria-label={`Edit weight for ${log.occurred_on}`}
                      onClick={() => {
                        setDate(log.occurred_on);
                        setWeightKg(log.weight_kg);
                        setNotes(log.notes ?? "");
                      }}
                    />
                    <Popconfirm
                      title="Delete this weigh-in?"
                      okText="Delete"
                      okButtonProps={{ danger: true }}
                      onConfirm={() => void onDeleteWeight(log.occurred_on)}
                    >
                      <Button
                        size="small"
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        aria-label={`Delete weight for ${log.occurred_on}`}
                      />
                    </Popconfirm>
                  </Flex>
                </div>
              ))
          )}
        </Flex>
      </Flex>
    </Drawer>
  );
}
