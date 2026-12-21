import { Alert, Button, Card, Typography } from "antd";
import { WEEKDAY_LABELS, type Weekday } from "../../habits/domain/habit";
import type { Routine } from "../../workouts/domain/workout";

type LlmRoutinePreviewProps = {
  routine: Routine;
  unmatchedNames: string[];
  onEdit: () => void;
};

export function LlmRoutinePreview({ routine, unmatchedNames, onEdit }: LlmRoutinePreviewProps) {
  const days = routine.schedule_days.map((day) => WEEKDAY_LABELS[day as Weekday]).join(", ") || "none";

  return (
    <Card title={routine.name} className="shadow-sm">
      {routine.notes ? <Typography.Paragraph>{routine.notes}</Typography.Paragraph> : null}
      <Typography.Paragraph type="secondary">
        Days: {days} · {routine.exercises.length} matched exercises
      </Typography.Paragraph>
      <ul className="mb-0 pl-5">
        {routine.exercises.map((exercise) => (
          <li key={`${exercise.exercise_id}-${exercise.position}`}>
            {exercise.exercise_name}: {exercise.target_sets} sets
            {exercise.target_reps ? ` · ${exercise.target_reps} reps` : ""}
            {exercise.target_weight ? ` · ${exercise.target_weight} kg` : ""}
          </li>
        ))}
      </ul>
      {unmatchedNames.length > 0 ? (
        <Alert
          className="!mt-4"
          type="warning"
          showIcon
          message="Some exercises were not in this student's library"
          description={unmatchedNames.join(", ")}
        />
      ) : null}
      <Button className="!mt-4" disabled={routine.exercises.length === 0} onClick={onEdit}>
        Edit this routine
      </Button>
    </Card>
  );
}
