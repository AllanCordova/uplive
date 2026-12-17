import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Empty, Flex, Input, Popconfirm, Segmented, Select, Typography } from "antd";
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

const SELECTED_CARD = "border-[#8a6232] bg-[#f6efe2]/70 ring-2 ring-[#8a6232]/20";

const KIND_BADGES: Record<ActivityKind, string> = {
  strength: "bg-[#f6efe2] text-[#8a6232]",
  cardio: "bg-orange-50 text-orange-700",
  sport: "bg-indigo-50 text-indigo-700",
};

type ExercisePickerProps = {
  exercises: Exercise[];
  selectedId?: number;
  activityKind?: ActivityKind;
  dense?: boolean;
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
  const badgeClass = KIND_BADGES[currentKind];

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
        className={`grid max-h-[min(28rem,62dvh)] grid-cols-2 gap-3 overflow-y-auto overscroll-contain p-0.5 ${
          dense ? "sm:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-4"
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
              className={`rounded-2xl border px-2.5 py-2.5 transition-[background-color,border-color,box-shadow] duration-150 ${
                selectedId === exercise.id
                  ? SELECTED_CARD
                  : "border-slate-200/80 bg-white hover:border-[#8a6232]/35 hover:bg-[#f6efe2]/50"
              }`}
            >
              <button type="button" className="w-full text-left" onClick={() => onSelect(exercise)}>
                {exercise.gif_url ? (
                  <img
                    src={exercise.gif_url}
                    alt=""
                    className="mb-2 h-36 w-full rounded-xl bg-slate-50 object-contain"
                  />
                ) : (
                  <div className="mb-2 flex h-36 items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
                    No demo
                  </div>
                )}
                <Typography.Text strong className="!block truncate">
                  {exercise.name}
                </Typography.Text>
                <Flex align="center" gap={6} wrap className="mt-1">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}
                  >
                    {strength
                      ? MUSCLE_GROUP_LABELS[exercise.muscle_group]
                      : ACTIVITY_KIND_LABELS[exercise.activity_kind]}
                  </span>
                  {exercise.custom ? (
                    <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
                      Custom
                    </span>
                  ) : null}
                </Flex>
              </button>
              <Flex align="center" justify="space-between" gap={4} className="mt-1">
                <Button type="link" size="small" className="!px-0" onClick={() => onOpen(exercise.id)}>
                  Details
                </Button>
                {exercise.custom && (onEdit || onDelete) ? (
                  <Flex align="center" gap={2}>
                    {onEdit ? (
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        aria-label={`Edit ${exercise.name}`}
                        onClick={() => onEdit(exercise)}
                      />
                    ) : null}
                    {onDelete ? (
                      <Popconfirm
                        title={`Delete ${exercise.name}?`}
                        description="Remove it from routines first if it is currently used."
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => void onDelete(exercise)}
                      >
                        <Button
                          type="text"
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          aria-label={`Delete ${exercise.name}`}
                        />
                      </Popconfirm>
                    ) : null}
                  </Flex>
                ) : null}
              </Flex>
            </div>
          ))
        )}
      </div>
    </Flex>
  );
}
