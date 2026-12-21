import { PlusOutlined } from "@ant-design/icons";
import { Button, Flex } from "antd";
import { useMemo, useState, type ReactNode } from "react";
import { DEFAULT_INTENSITY } from "../domain/intensity-levels";
import type { ActivityKind, Exercise, MeasureKind } from "../domain/workout";
import { secondsFromMinutes } from "./duration-minutes";
import { ExercisePicker } from "./exercise-picker";
import { RoutineAddBar, type CardioMetricMode } from "./routine-add-bar";
import { newDraftKey, type ExerciseDraft } from "./routine-draft";

export type { ExerciseDraft };

type RoutineExerciseDraftsProps = {
  exercises: Exercise[];
  drafts: ExerciseDraft[];
  footer: ReactNode;
  onCreateCustomExercise?: (activityKind: ActivityKind) => void;
  onChange: (drafts: ExerciseDraft[]) => void;
  onOpenExercise: (exerciseId: number) => void;
};

export function RoutineExerciseDrafts({
  exercises,
  drafts,
  footer,
  onCreateCustomExercise,
  onChange,
  onOpenExercise,
}: RoutineExerciseDraftsProps) {
  const [activityKind, setActivityKind] = useState<ActivityKind>("strength");
  const [picked, setPicked] = useState<Exercise | undefined>();
  const [cardioMode, setCardioMode] = useState<CardioMetricMode>("time");
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState<number | null>(8);
  const [weight, setWeight] = useState<number | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number | null>(60);
  const [minutes, setMinutes] = useState<number | null>(30);
  const [distanceKm, setDistanceKm] = useState<number | null>(5);
  const [intensity, setIntensity] = useState<number | null>(DEFAULT_INTENSITY);

  const measureKind: MeasureKind =
    picked?.measure_kind ?? (activityKind === "strength" ? "weight_reps" : "intensity_duration");
  const supportsDistance = picked ? picked.supports_distance : activityKind === "cardio";

  const addedCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const draft of drafts) {
      counts.set(draft.exercise_id, (counts.get(draft.exercise_id) ?? 0) + 1);
    }
    return counts;
  }, [drafts]);

  function changeKind(next: ActivityKind) {
    setActivityKind(next);
    setPicked(undefined);
    setCardioMode("time");
    setSets(next === "strength" ? 3 : 1);
  }

  function selectExercise(exercise: Exercise) {
    setPicked(exercise);
    if (exercise.measure_kind === "intensity_duration") setSets(1);
    if (!exercise.supports_distance) setCardioMode("time");
  }

  function addDraft() {
    if (!picked) return;
    const kind = picked.measure_kind;
    const useDistance = kind === "intensity_duration" && picked.supports_distance && cardioMode === "distance";

    onChange([
      ...drafts,
      {
        draftKey: newDraftKey(),
        exercise_id: picked.id,
        name: picked.name,
        measure_kind: kind,
        target_sets: sets,
        target_reps: kind === "weight_reps" || kind === "reps_only" ? reps : null,
        target_weight: kind === "weight_reps" ? weight : null,
        target_duration_seconds:
          kind === "intensity_duration"
            ? useDistance
              ? null
              : secondsFromMinutes(minutes)
            : kind === "duration"
              ? durationSeconds
              : null,
        target_distance_km: useDistance ? distanceKm : null,
        target_intensity: kind === "intensity_duration" ? intensity : null,
      },
    ]);
    setPicked(undefined);
  }

  return (
    <div className="flex flex-col gap-3">
      <ExercisePicker
        dense
        exercises={exercises}
        selectedId={picked?.id}
        activityKind={activityKind}
        addedCounts={addedCounts}
        toolbarAction={
          onCreateCustomExercise ? (
            <Button
              icon={<PlusOutlined />}
              htmlType="button"
              aria-label="Create custom exercise"
              onClick={() => onCreateCustomExercise(activityKind)}
            >
              <span className="hidden sm:inline">Create custom exercise</span>
              <span className="sm:hidden">Custom</span>
            </Button>
          ) : null
        }
        onActivityKindChange={changeKind}
        onSelect={selectExercise}
        onOpen={onOpenExercise}
      />
      <div className="sticky bottom-[calc(var(--mobile-tab-bar-height)+env(safe-area-inset-bottom))] z-20 -mx-4 mt-3 border-t border-[#8a6232]/20 bg-[#f7f3ea]/95 px-4 py-2.5 shadow-[0_-4px_16px_rgba(28,25,21,0.08)] backdrop-blur-md md:bottom-0 md:mx-0 md:rounded-xl md:border md:px-3 md:py-3">
        <div className={picked ? "mb-3" : "hidden md:block md:mb-3"}>
          <RoutineAddBar
            picked={picked}
            measureKind={measureKind}
            supportsDistance={supportsDistance}
            cardioMode={cardioMode}
            sets={sets}
            reps={reps}
            weight={weight}
            durationSeconds={durationSeconds}
            minutes={minutes}
            distanceKm={distanceKm}
            intensity={intensity}
            onCardioMode={setCardioMode}
            onSets={setSets}
            onReps={setReps}
            onWeight={setWeight}
            onDurationSeconds={setDurationSeconds}
            onMinutes={setMinutes}
            onDistanceKm={setDistanceKm}
            onIntensity={setIntensity}
            onAdd={addDraft}
            onClear={() => setPicked(undefined)}
          />
        </div>
        <Flex vertical gap={8}>
          {footer}
        </Flex>
      </div>
    </div>
  );
}
