import { Card, Typography } from "antd";
import type { ExerciseBurn } from "../domain/exercise-burn";

type WorkoutBurnCardProps = {
  burn: ExerciseBurn;
};

export function WorkoutBurnCard({ burn }: WorkoutBurnCardProps) {
  const title = burn.missingWeight
    ? "Weight needed to estimate exercise kcal"
    : `${burn.kcal ?? 0} kcal burned in exercise today`;
  const detail = burn.missingWeight
    ? "Completed sessions still count. Log a body weight and today’s burn can be estimated."
    : "Estimated from today’s completed sessions. Resting burn stays on the nutrition day balance.";

  return (
    <Card className="shadow-sm">
      <Typography.Text strong className="!text-base !text-[#0f172a]">
        {title}
      </Typography.Text>
      <Typography.Paragraph type="secondary" className="!mb-0 !mt-1 !text-xs">
        {detail}
      </Typography.Paragraph>
    </Card>
  );
}
