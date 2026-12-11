import { DeleteOutlined, EditOutlined, HolderOutlined } from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Card, Modal, Popconfirm, Space, Typography } from "antd";
import { useState, type PointerEvent } from "react";
import type { Task, TaskInput } from "../domain/task";
import { TaskForm } from "./task-form";

type TaskItemProps = {
  task: Task;
  onUpdate: (id: number, input: TaskInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

function stopDrag(event: PointerEvent) {
  event.stopPropagation();
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  async function confirmDelete() {
    setBusy(true);
    try {
      await onDelete(task.id);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card
        size="small"
        className={isDragging ? "shadow-lg ring-2 ring-[#1677ff]/40" : undefined}
        styles={{ body: { padding: 16 } }}
      >
        <div
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder ${task.title}`}
          className="flex cursor-grab touch-none items-start gap-3 active:cursor-grabbing"
        >
          <HolderOutlined className="mt-1 text-[rgba(0,0,0,0.45)]" />
          <div className="min-w-0 flex-1">
            <Typography.Text strong>{task.title}</Typography.Text>
            {task.description && (
              <Typography.Paragraph
                type="secondary"
                className="!mb-0 !mt-1"
                ellipsis={{ rows: 2 }}
              >
                {task.description}
              </Typography.Paragraph>
            )}
          </div>
          <Space size={4} onPointerDown={stopDrag}>
            <Button
              type="text"
              aria-label={`Edit ${task.title}`}
              icon={<EditOutlined />}
              disabled={busy}
              onClick={() => setEditing(true)}
            />
            <Popconfirm
              title="Delete this task?"
              description={`“${task.title}” will be permanently removed.`}
              okText="Delete"
              cancelText="Cancel"
              okButtonProps={{ danger: true, loading: busy }}
              onConfirm={confirmDelete}
            >
              <Button
                type="text"
                danger
                aria-label={`Delete ${task.title}`}
                icon={<DeleteOutlined />}
                loading={busy}
              />
            </Popconfirm>
          </Space>
        </div>
      </Card>

      <Modal
        title="Edit task"
        open={editing}
        onCancel={() => setEditing(false)}
        footer={null}
        destroyOnHidden
        centered
      >
        <TaskForm
          initial={{
            title: task.title,
            description: task.description ?? undefined,
          }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            await onUpdate(task.id, input);
            setEditing(false);
          }}
        />
      </Modal>
    </div>
  );
}
