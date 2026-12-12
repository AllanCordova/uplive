import { Button, Empty, Flex, Input, Segmented, Select, Typography } from "antd";
import { useMemo, useState } from "react";
import {
  ACTIVITY_KIND_LABELS,
  MUSCLE_GROUP_LABELS,
  MUSCLE_GROUPS,
  type ActivityKind,
  type Exercise,
  type MuscleGroup,
} from "../domain/workout";
import { ACTIVITY_KIND_OPTIONS } from "./activity-kind-options";

type ExercisePickerProps = {
  exercises: Exercise[];
  selectedId?: number;
  activityKind?: ActivityKind;
  dense?: boolean;
  onActivityKindChange?: (kind: ActivityKind) => void;
  onSelect: (exercise: Exercise) => void;
  onOpen: (exerciseId: number) => void;
};

export function ExercisePicker({
  exercises,
  selectedId,
  activityKind,
  dense = false,
  onActivityKindChange,
  onSelect,
  onOpen,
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
    <Flex vertical gap={8}>
      <Segmented
        className="self-start"
        value={currentKind}
        onChange={(value) => changeKind(value as ActivityKind)}
        options={ACTIVITY_KIND_OPTIONS}
      />
      <Flex gap={8} wrap>
        <Input
          allowClear
          value={query}
          placeholder={strength ? "Search exercises" : `Search ${ACTIVITY_KIND_LABELS[currentKind].toLowerCase()}`}
          onChange={(event) => setQuery(event.target.value)}
          className="min-w-[12rem] flex-1"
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
            className="min-w-[10rem]"
          />
        ) : null}
      </Flex>
      <div
        className={`grid max-h-[min(28rem,62vh)] grid-cols-2 gap-3 overflow-y-auto ${
          dense ? "lg:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-4"
        }`}
      >
        {visible.length === 0 ? (
          <div className="col-span-full">
            <Empty description="No exercises match." />
          </div>
        ) : (
          visible.map((exercise) => (
            <div
              key={exercise.id}
              className={`rounded-xl border px-2 py-2 ${
                selectedId === exercise.id ? "border-[#69b1ff] bg-[#e6f4ff]" : "border-black/5 bg-white"
              }`}
            >
              <button type="button" className="w-full text-left" onClick={() => onSelect(exercise)}>
                {exercise.gif_url ? (
                  <img
                    src={exercise.gif_url}
                    alt=""
                    className="mb-2 h-36 w-full rounded-lg bg-[#fafafa] object-contain"
                  />
                ) : (
                  <div className="mb-2 flex h-36 items-center justify-center rounded-lg bg-[#fafafa] text-xs text-black/45">
                    No demo
                  </div>
                )}
                <Typography.Text strong className="!block truncate">
                  {exercise.name}
                </Typography.Text>
                <Typography.Text type="secondary" className="!text-xs">
                  {strength ? MUSCLE_GROUP_LABELS[exercise.muscle_group] : ACTIVITY_KIND_LABELS[exercise.activity_kind]}
                </Typography.Text>
              </button>
              <Button type="link" size="small" className="!px-0" onClick={() => onOpen(exercise.id)}>
                Details
              </Button>
            </div>
          ))
        )}
      </div>
    </Flex>
  );
}
