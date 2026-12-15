import { Card, Typography } from "antd";
import type { StrengthProgress } from "../domain/strength-progress";
import { MuscleMap } from "./muscle-map";

type StrengthCardProps = {
  progress: StrengthProgress;
};

export function StrengthCard({ progress }: StrengthCardProps) {
  return (
    <Card title="Strength" className="h-full shadow-sm">
      <Typography.Title level={3} className="!mb-1 tabular-nums">
        {progress.score.toLocaleString()}
      </Typography.Title>
      <Typography.Paragraph type="secondary" className="!mb-4">
        Last 28 days. Volume {progress.volume_load.toLocaleString()} kg×reps, {progress.progression_hits} load{" "}
        {progress.progression_hits === 1 ? "increase" : "increases"}, protein bonus on {progress.protein_bonus_days}{" "}
        {progress.protein_bonus_days === 1 ? "day" : "days"}. This score is training load, not muscle gained.
      </Typography.Paragraph>
      <MuscleMap muscles={progress.muscles} />
      <Typography.Paragraph type="secondary" className="!mb-0 !mt-4 !text-xs">
        Color is completed strength sets in the last 7 days. A quiet group cools off. It does not mean a muscle grew.
      </Typography.Paragraph>
    </Card>
  );
}
