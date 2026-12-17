import { Typography } from "antd";
import type { ObjectiveAnswers } from "../domain/objective";
import { setupPreview } from "../domain/objective-flow";

type ReviewStepProps = {
  answers: ObjectiveAnswers;
};

function line(label: string, values: string[]) {
  return `${label}: ${values.length > 0 ? values.join(", ") : "skipped"}`;
}

export function ReviewStep({ answers }: ReviewStepProps) {
  const preview = setupPreview(answers);
  const calories = preview.calories == null ? "skipped" : `${preview.calories.toLocaleString("en-US")} kcal`;

  return (
    <div className="flex flex-col gap-3 text-center">
      <Typography.Paragraph type="secondary" className="!mb-0 !text-base">
        Here's what we'll set up. You can change every detail later.
      </Typography.Paragraph>
      <Typography.Text>{line("Habits", preview.habits)}</Typography.Text>
      <Typography.Text>{line("Training", preview.routines)}</Typography.Text>
      <Typography.Text>{`Calories: ${calories}`}</Typography.Text>
      <Typography.Text>{line("Meals", preview.meals)}</Typography.Text>
    </div>
  );
}
