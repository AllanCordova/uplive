import { Empty, Flex, Input, Segmented, Select } from "antd";
import { useMemo, useState, type ReactNode } from "react";
import {
  ACTIVITY_KIND_LABELS,
  MUSCLE_GROUP_LABELS,
  MUSCLE_GROUPS,
  type ActivityKind,
  type Exercise,
  type MuscleGroup,
} from "../domain/workout";
import { matchesExercisePicker } from "../domain/exercise-picker-filter";
import { ACTIVITY_KIND_OPTIONS } from "./activity-kind-options";
import { ExercisePickerCard } from "./exercise-picker-card";

type ExercisePickerProps = {
  exercises: Exercise[];
  selectedId?: number;
  activityKind?: ActivityKind;
  dense?: boolean;
  addedCounts?: ReadonlyMap<number, number>;
  toolbarAction?: ReactNode;
  onActivityKindChange?: (kind: ActivityKind) => void;
  onSelect: (exercise: Exercise) => void;
  onOpen: (exerciseId: number) => void;
  onEdit?: (exercise: Exercise) => void;
  onDelete?: (exercise: Exercise) => Promise<void>;
};

export function ExercisePicker({
  exercises,
  selectedId,
  activityKind,
  dense = false,
  addedCounts,
  toolbarAction,
  onActivityKindChange,
  onSelect,
  onOpen,
  onEdit,
  onDelete,
}: ExercisePickerProps) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<MuscleGroup | undefined>();
  const [kind, setKind] = useState<ActivityKind>(activityKind ?? "strength");
  const [homeOnly, setHomeOnly] = useState(false);
  const currentKind = activityKind ?? kind;
  const strength = currentKind === "strength";

  const visible = useMemo(
    () => exercises.filter((exercise) => matchesExercisePicker(exercise, { query, kind: currentKind, group, homeOnly })),
    [exercises, query, group, currentKind, homeOnly],
  );

  function changeKind(next: ActivityKind) {
    setKind(next);
    setGroup(undefined);
    onActivityKindChange?.(next);
  }

  return (
    <Flex vertical gap={10}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          className="w-full sm:w-auto [&_.ant-segmented-group]:grid [&_.ant-segmented-group]:grid-cols-3 sm:[&_.ant-segmented-group]:flex"
          value={currentKind}
          onChange={(value) => changeKind(value as ActivityKind)}
          options={ACTIVITY_KIND_OPTIONS}
        />
        {toolbarAction ? <div className="shrink-0">{toolbarAction}</div> : null}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center">
        <Input
          allowClear
          value={query}
          placeholder={strength ? "Search exercises" : `Search ${ACTIVITY_KIND_LABELS[currentKind].toLowerCase()}`}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-0 flex-1"
        />
        {strength ? (
          <Select
            allowClear
            placeholder="Muscle group"
            value={group}
            onChange={(value) => setGroup(value)}
            options={MUSCLE_GROUPS.map((item) => ({
              value: item,
              label: MUSCLE_GROUP_LABELS[item],
            }))}
            className="w-full sm:w-44"
          />
        ) : null}
        <Segmented
          value={homeOnly ? "home" : "all"}
          onChange={(value) => setHomeOnly(value === "home")}
          options={[
            { label: "All", value: "all" },
            { label: "Home", value: "home" },
          ]}
          className="w-full sm:w-auto"
        />
      </div>

      <div
        className={`grid grid-cols-2 gap-2.5 p-0.5 md:overflow-y-auto md:overscroll-contain ${
          dense
            ? "sm:grid-cols-3 md:max-h-[min(32rem,62dvh)]"
            : "sm:grid-cols-3 lg:grid-cols-4 md:max-h-[min(34rem,65dvh)]"
        }`}
      >
        {visible.length === 0 ? (
          <div className="col-span-full">
            <Empty description="No exercises match." />
          </div>
        ) : (
          visible.map((exercise) => (
            <ExercisePickerCard
              key={exercise.id}
              exercise={exercise}
              selected={selectedId === exercise.id}
              addedCount={addedCounts?.get(exercise.id)}
              onSelect={onSelect}
              onOpen={onOpen}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </Flex>
  );
}
