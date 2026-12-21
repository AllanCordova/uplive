import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Flex, Popconfirm, Typography } from "antd";
import {
  ACTIVITY_KIND_LABELS,
  MUSCLE_GROUP_LABELS,
  type ActivityKind,
  type Exercise,
} from "../domain/workout";

const SELECTED_CARD = "border-[#8a6232] bg-[#f6efe2]/70 ring-2 ring-[#8a6232]/20";

const KIND_BADGES: Record<ActivityKind, string> = {
  strength: "bg-[#f6efe2] text-[#8a6232]",
  cardio: "bg-orange-50 text-orange-700",
  sport: "bg-indigo-50 text-indigo-700",
};

type ExercisePickerCardProps = {
  exercise: Exercise;
  selected: boolean;
  addedCount?: number;
  onSelect: (exercise: Exercise) => void;
  onOpen: (exerciseId: number) => void;
  onEdit?: (exercise: Exercise) => void;
  onDelete?: (exercise: Exercise) => Promise<void>;
};

export function ExercisePickerCard({
  exercise,
  selected,
  addedCount = 0,
  onSelect,
  onOpen,
  onEdit,
  onDelete,
}: ExercisePickerCardProps) {
  const strength = exercise.activity_kind === "strength";
  const badgeClass = KIND_BADGES[exercise.activity_kind];

  return (
    <div
      className={`rounded-2xl border px-2.5 py-2.5 transition-[background-color,border-color,box-shadow] duration-150 ${
        selected
          ? SELECTED_CARD
          : "border-slate-200/80 bg-white hover:border-[#8a6232]/35 hover:bg-[#f6efe2]/50"
      }`}
    >
      <button type="button" className="w-full text-left" onClick={() => onSelect(exercise)}>
        <div className="relative mb-2">
          {exercise.gif_url ? (
            <img
              src={exercise.gif_url}
              alt=""
              className="h-24 w-full rounded-xl bg-slate-50 object-contain sm:h-32"
            />
          ) : (
            <div className="flex h-24 items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400 sm:h-32">
              No demo
            </div>
          )}
          {addedCount > 0 ? (
            <span className="absolute top-1.5 right-1.5 rounded-full bg-[#8a6232] px-2 py-0.5 text-[10px] font-semibold text-white shadow-xs tabular-nums">
              {addedCount > 1 ? `×${addedCount}` : "Added"}
            </span>
          ) : null}
        </div>
        <Typography.Text strong className="!block truncate !text-sm">
          {exercise.name}
        </Typography.Text>
        <Flex align="center" gap={6} wrap className="mt-1">
          <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeClass}`}>
            {strength
              ? MUSCLE_GROUP_LABELS[exercise.muscle_group]
              : ACTIVITY_KIND_LABELS[exercise.activity_kind]}
          </span>
          {exercise.home ? (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Home
            </span>
          ) : null}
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
  );
}
