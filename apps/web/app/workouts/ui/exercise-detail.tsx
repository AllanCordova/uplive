import { Card, Flex, Typography } from "antd";
import { ACTIVITY_KIND_LABELS, MUSCLE_GROUP_LABELS, type Exercise } from "../domain/workout";

const CREDIT = "Open Exercises Dataset by Laurent Wu, licensed under CC BY 4.0.";

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  return (
    <Card className="shadow-sm">
      <Flex vertical gap={16}>
        {exercise.gif_url ? (
          <img
            src={exercise.gif_url}
            alt={`${exercise.name} demonstration`}
            className="mx-auto max-h-72 w-full max-w-md rounded-xl object-contain bg-[#fafafa]"
          />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-xl bg-[#fafafa] text-black/45">
            No demo GIF for this exercise yet.
          </div>
        )}
        <div>
          <Typography.Title level={3} className="!mb-1">
            {exercise.name}
          </Typography.Title>
          <Typography.Text type="secondary">
            {ACTIVITY_KIND_LABELS[exercise.activity_kind]}
            {exercise.activity_kind === "strength" ? ` · ${MUSCLE_GROUP_LABELS[exercise.muscle_group]}` : ""}
            {" · "}
            {exercise.measure_kind.replaceAll("_", " ")}
          </Typography.Text>
        </div>
        <Typography.Paragraph className="!mb-0">
          {exercise.description || "No how-to text yet. Log this movement as you perform it."}
        </Typography.Paragraph>
        {exercise.gif_url ? (
          <Typography.Text type="secondary" className="!text-xs">
            Demo animation: {CREDIT}
          </Typography.Text>
        ) : null}
      </Flex>
    </Card>
  );
}
