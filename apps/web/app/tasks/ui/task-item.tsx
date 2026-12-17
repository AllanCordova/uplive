import {
  CalendarOutlined,
  ClockCircleOutlined,
  DeleteOutlined,
  EditOutlined,
  HolderOutlined,
  StarFilled,
  StarOutlined,
} from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Checkbox, Modal, Popconfirm, Typography } from "antd";
import { useRef, useState, type PointerEvent } from "react";
import type { Task, TaskInput } from "../domain/task";
import { TASK_COLOR_SURFACE } from "../domain/task-colors";
import { dueParts, taskPatch } from "./task-item-helpers";
import { TaskForm } from "./task-form";

type TaskItemProps = {
  task: Task;
  sortable: boolean;
  onUpdate: (id: number, input: TaskInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

function stopDrag(event: PointerEvent) {
  event.stopPropagation();
}

export function TaskItem({ task, sortable, onUpdate, onDelete }: TaskItemProps) {
  const [editing, setEditing] = useState(false);
  const leaveTask = useRef<(leave: () => void) => void>((leave) => leave());
  const [busy, setBusy] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, disabled: !sortable });
  const completed = task.status === "completed";
  const due = task.due_at ? dueParts(task.due_at) : null;
  const surface = TASK_COLOR_SURFACE[task.color] ?? TASK_COLOR_SURFACE.none;

  async function patch(input: TaskInput) {
    setBusy(true);
    try {
      await onUpdate(task.id, input);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        backgroundColor: surface,
      }}
      className={`rounded-2xl border border-black/5 shadow-sm ${
        isDragging ? "z-10 shadow-lg ring-2 ring-[#8a6232]/40" : ""
      } ${completed ? "opacity-65" : ""}`}
    >
      <div className="grid grid-cols-[20px_28px_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-3 py-3">
        {sortable ? (
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Drag to reorder ${task.title}`}
            className="col-start-1 row-start-1 mt-1 cursor-grab touch-none border-0 bg-transparent p-0 text-black/35 active:cursor-grabbing"
          >
            <HolderOutlined />
          </button>
        ) : (
          <span className="col-start-1 row-start-1" />
        )}

        <div onPointerDown={stopDrag} className="col-start-2 row-start-1 flex h-7 items-center">
          <Checkbox
            checked={completed}
            disabled={busy}
            className="task-complete-checkbox"
            aria-label={`Mark ${task.title} ${completed ? "pending" : "completed"}`}
            onChange={(event) =>
              patch(taskPatch(task, { status: event.target.checked ? "completed" : "pending" }))
            }
          />
        </div>

        <Typography.Text
          strong
          delete={completed}
          className="col-start-3 row-start-1 min-w-0 truncate !block !text-[15px] !leading-7"
        >
          {task.title}
        </Typography.Text>

        <div onPointerDown={stopDrag} className="col-start-4 row-start-1 flex h-7 items-center gap-0.5">
          <Button
            type="text"
            size="small"
            aria-label={`${task.starred ? "Unmark" : "Mark"} important ${task.title}`}
            icon={task.starred ? <StarFilled className="!text-[#fbbc04]" /> : <StarOutlined />}
            disabled={busy}
            onClick={() => patch(taskPatch(task, { starred: !task.starred }))}
          />
          <Button
            type="text"
            size="small"
            aria-label={`Edit ${task.title}`}
            icon={<EditOutlined />}
            disabled={busy}
            onClick={() => setEditing(true)}
          />
          <Popconfirm
            title="Delete this task?"
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true, loading: busy }}
            onConfirm={async () => {
              setBusy(true);
              try {
                await onDelete(task.id);
              } finally {
                setBusy(false);
              }
            }}
          >
            <Button type="text" size="small" danger aria-label={`Delete ${task.title}`} icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>

        {task.description ? (
          <Typography.Paragraph
            type="secondary"
            className="col-start-3 row-start-2 !mb-0 !mt-0 !text-sm !leading-5"
            ellipsis={{ rows: 2 }}
          >
            {task.description}
          </Typography.Paragraph>
        ) : null}

        {due ? (
          <div
            className={`col-start-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-black/55 ${
              task.description ? "row-start-3" : "row-start-2"
            }`}
          >
            <span className="inline-flex items-center gap-1">
              <CalendarOutlined /> {due.date}
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockCircleOutlined /> {due.time}
            </span>
            {task.priority !== "none" ? (
              <span className="rounded-full bg-black/5 px-2 py-0.5 capitalize">{task.priority}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      <Modal title="Edit task" open={editing} onCancel={() => leaveTask.current(() => setEditing(false))} footer={null} destroyOnHidden centered>
        <TaskForm
          initial={{
            title: task.title,
            description: task.description ?? undefined,
            status: task.status,
            due_at: task.due_at,
            priority: task.priority,
            starred: task.starred,
            color: task.color,
          }}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onBindLeave={(requestLeave) => {
            leaveTask.current = requestLeave;
          }}
          onSubmit={async (input) => {
            await onUpdate(task.id, { ...input, status: task.status });
            setEditing(false);
          }}
        />
      </Modal>
    </div>
  );
}
