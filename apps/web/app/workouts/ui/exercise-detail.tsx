import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Popconfirm, Tag, Typography } from "antd";
import {
  ACTIVITY_KIND_LABELS,
  MEASURE_KIND_LABELS,
  MUSCLE_GROUP_LABELS,
  type Exercise,
} from "../domain/workout";

const CREDIT = "Open Exercises Dataset by Laurent Wu, licensed under CC BY 4.0.";

type ExerciseDetailProps = {
  exercise: Exercise;
  busy?: boolean;
  onEdit?: () => void;
  onDelete?: () => Promise<void>;
};

export function ExerciseDetail({ exercise, busy = false, onEdit, onDelete }: ExerciseDetailProps) {
  return (
    <Card className="shadow-sm">
      <Flex vertical gap={16}>
        {exercise.gif_url ? (
          <img
            src={exercise.gif_url}
            alt={`${exercise.name} demonstration`}
            className="mx-auto max-h-72 w-full max-w-md rounded-xl bg-slate-50 object-contain"
          />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-xl bg-slate-50 text-slate-400">
            No demo GIF for this exercise yet.
          </div>
        )}
        <Flex align="start" justify="space-between" gap={12} wrap>
          <div>
            <Flex align="center" gap={8} wrap>
              <Typography.Title level={3} className="!mb-1">
                {exercise.name}
              </Typography.Title>
              {exercise.home ? (
                <Tag color="green" className="!m-0">
                  Home
                </Tag>
              ) : null}
              {exercise.custom ? (
                <Tag color="purple" className="!m-0">
                  Custom
                </Tag>
              ) : null}
            </Flex>
            <Typography.Text type="secondary">
              {ACTIVITY_KIND_LABELS[exercise.activity_kind]}
              {exercise.activity_kind === "strength"
                ? ` · ${MUSCLE_GROUP_LABELS[exercise.muscle_group]}`
                : ""}
              {" · "}
              {MEASURE_KIND_LABELS[exercise.measure_kind]}
            </Typography.Text>
          </div>
          {exercise.custom && (onEdit || onDelete) ? (
            <Flex gap={8} wrap>
              {onEdit ? (
                <Button icon={<EditOutlined />} onClick={onEdit} disabled={busy}>
                  Edit
                </Button>
              ) : null}
              {onDelete ? (
                <Popconfirm
                  title="Delete this custom exercise?"
                  description="Past workout logs keep the name. Exercises used in a routine must be removed from the routine first."
                  okText="Delete"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => void onDelete()}
                >
                  <Button danger icon={<DeleteOutlined />} loading={busy}>
                    Delete
                  </Button>
                </Popconfirm>
              ) : null}
            </Flex>
          ) : null}
        </Flex>
        <Typography.Paragraph className="!mb-0">
          {exercise.description || "No how-to text yet. Log this movement as you perform it."}
        </Typography.Paragraph>
        {exercise.gif_url ? (
          <Typography.Text type="secondary" className="!text-xs">
            Demo animation: {CREDIT}
          </Typography.Text>
        ) : null}
      </Flex>
    </Card>
  );
}
