import { Card } from "antd";
import type { Exercise } from "../domain/workout";
import { ExercisePicker } from "./exercise-picker";

type ExerciseLibraryProps = {
  exercises: Exercise[];
  onOpen: (exerciseId: number) => void;
  onEdit?: (exercise: Exercise) => void;
  onDelete?: (exercise: Exercise) => Promise<void>;
};

export function ExerciseLibrary({ exercises, onOpen, onEdit, onDelete }: ExerciseLibraryProps) {
  return (
    <Card title="Library" className="shadow-sm">
      <ExercisePicker
        exercises={exercises}
        onSelect={(exercise) => onOpen(exercise.id)}
        onOpen={onOpen}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </Card>
  );
}
