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
  const currentKind = activityKind ?? kind;
  const strength = currentKind === "strength";

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return exercises.filter((exercise) => {
      const matchesName = !needle || exercise.name.toLowerCase().includes(needle);
      const matchesKind = exercise.activity_kind === currentKind;
      const matchesGroup = !strength || !group || exercise.muscle_group === group;
      return matchesName && matchesKind && matchesGroup;
    });
  }, [exercises, query, group, currentKind, strength]);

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
