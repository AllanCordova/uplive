import { Flex } from "antd";
import { useState, type ReactNode } from "react";
import type { ActivityKind, Exercise } from "../domain/workout";
import { secondsFromMinutes } from "./duration-minutes";
import { ExercisePicker } from "./exercise-picker";
import { RoutineAddBar } from "./routine-add-bar";
import type { ExerciseDraft } from "./routine-draft";
import { RoutineDraftList } from "./routine-draft-list";

export type { ExerciseDraft };

type RoutineExerciseDraftsProps = {
  exercises: Exercise[];
  drafts: ExerciseDraft[];
  footer: ReactNode;
  onCreateExercise: (name: string, activityKind: ActivityKind) => Promise<Exercise>;
  onChange: (drafts: ExerciseDraft[]) => void;
  onOpenExercise: (exerciseId: number) => void;
};

export function RoutineExerciseDrafts({
  exercises,
  drafts,
  footer,
  onCreateExercise,
  onChange,
  onOpenExercise,
}: RoutineExerciseDraftsProps) {
  const [activityKind, setActivityKind] = useState<ActivityKind>("strength");
  const [picked, setPicked] = useState<Exercise | undefined>();
  const [newName, setNewName] = useState("");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState<number | null>(8);
  const [weight, setWeight] = useState<number | null>(null);
  const [minutes, setMinutes] = useState<number | null>(30);
  const [intensity, setIntensity] = useState<number | null>(5);
  const timed = activityKind !== "strength";

  function changeKind(next: ActivityKind) {
    setActivityKind(next);
    setPicked(undefined);
    setSets(next === "strength" ? 3 : 1);
  }

  async function addDraft() {
    let exercise = picked;
    if (!exercise && newName.trim()) {
      exercise = await onCreateExercise(newName.trim(), activityKind);
    }
    if (!exercise) return;
    onChange([
      ...drafts,
      {
        exercise_id: exercise.id,
        name: exercise.name,
        measure_kind: exercise.measure_kind,
        target_sets: sets,
        target_reps: timed ? null : reps,
        target_weight: timed ? null : weight,
        target_duration_seconds: timed ? secondsFromMinutes(minutes) : null,
        target_intensity: timed ? intensity : null,
      },
    ]);
    setPicked(undefined);
    setNewName("");
  }

  const addBar = (
    <RoutineAddBar
      wide
      picked={picked}
      customName={newName}
      timed={timed}
      sets={sets}
      reps={reps}
      weight={weight}
      minutes={minutes}
      intensity={intensity}
      onCustomName={setNewName}
      onSets={setSets}
      onReps={setReps}
      onWeight={setWeight}
      onMinutes={setMinutes}
      onIntensity={setIntensity}
      onAdd={() => void addDraft()}
    />
  );

  return (
    <div className="flex flex-col gap-3 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-4">
      <div className="sticky top-0 z-10 bg-white py-1 lg:static lg:col-start-1 lg:sticky lg:top-4">
        <RoutineDraftList
          drafts={drafts}
          onOpen={onOpenExercise}
          onRemove={(index) => onChange(drafts.filter((_, i) => i !== index))}
        />
      </div>
      <div className="lg:col-start-2">
        <ExercisePicker
          dense
          exercises={exercises}
          selectedId={picked?.id}
          activityKind={activityKind}
          onActivityKindChange={changeKind}
          onSelect={setPicked}
          onOpen={onOpenExercise}
        />
      </div>
      <div className="sticky bottom-0 z-20 -mx-2 border-t border-black/5 bg-white px-2 py-3 lg:col-span-2 lg:mx-0 lg:px-0">
        <div className="mb-3">{addBar}</div>
        <Flex vertical gap={8}>
          {footer}
        </Flex>
      </div>
    </div>
  );
}
