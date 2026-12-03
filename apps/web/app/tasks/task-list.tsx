import { DeleteOutlined } from "@ant-design/icons";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { App, Button, Card, Empty, Flex, Typography } from "antd";
import { useState } from "react";
import {
  createTask,
  deleteAllTasks,
  deleteTask,
  reorderTasks,
  updateTask,
} from "./api";
import { Paginator } from "../components/paginator";
import { TASKS_PAGE_SIZE } from "./constants";
import { TaskForm } from "./task-form";
import { TaskItem } from "./task-item";
import type { Task, TaskInput } from "./types";

type TaskListProps = {
  initialTasks: Task[];
};

export function TaskList({ initialTasks }: TaskListProps) {
  const { modal, message } = App.useApp();
  const [tasks, setTasks] = useState(initialTasks);
  const [page, setPage] = useState(1);
  const [deletingAll, setDeletingAll] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const totalPages = Math.max(1, Math.ceil(tasks.length / TASKS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * TASKS_PAGE_SIZE;
  const pageTasks = tasks.slice(pageStart, pageStart + TASKS_PAGE_SIZE);

  async function handleCreate(input: TaskInput) {
    const task = await createTask(input);
    setTasks((current) => [...current, task]);
    setPage(Math.ceil((tasks.length + 1) / TASKS_PAGE_SIZE));
  }

  async function handleUpdate(id: number, input: TaskInput) {
    const updated = await updateTask(id, input);
    setTasks((current) =>
      current.map((task) => (task.id === id ? updated : task)),
    );
  }

  async function handleDelete(id: number) {
    await deleteTask(id);
    setTasks((current) => {
      const next = current.filter((task) => task.id !== id);
      setPage((currentPageValue) =>
        Math.min(
          currentPageValue,
          Math.max(1, Math.ceil(next.length / TASKS_PAGE_SIZE)),
        ),
      );
      return next;
    });
    message.success("Task deleted");
  }

  function confirmDeleteAll() {
    modal.confirm({
      title: "Delete all tasks?",
      content: `This will permanently remove all ${tasks.length} tasks.`,
      okText: "Delete all",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        setDeletingAll(true);
        try {
          await deleteAllTasks();
          setTasks([]);
          setPage(1);
          message.success("All tasks deleted");
        } finally {
          setDeletingAll(false);
        }
      },
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = pageTasks.findIndex((task) => task.id === active.id);
    const newIndex = pageTasks.findIndex((task) => task.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reordered = arrayMove(
      tasks,
      pageStart + oldIndex,
      pageStart + newIndex,
    );
    setTasks(reordered);

    try {
      const next = await reorderTasks(reordered.map((task) => task.id));
      setTasks(next);
    } catch {
      setTasks(tasks);
    }
  }

  return (
    <Flex vertical gap={24}>
      <Card title="Add task">
        <TaskForm submitLabel="Create" onSubmit={handleCreate} />
      </Card>

      <Card
        title={
          <Flex align="baseline" gap={8}>
            <span>Tasks</span>
            <Typography.Text type="secondary">{tasks.length}</Typography.Text>
          </Flex>
        }
        extra={
          tasks.length > 0 ? (
            <Button
              danger
              icon={<DeleteOutlined />}
              loading={deletingAll}
              onClick={confirmDeleteAll}
            >
              Delete all
            </Button>
          ) : null
        }
      >
        {tasks.length === 0 ? (
          <Empty description="No tasks yet. Create one above." />
        ) : (
          <Flex vertical gap={16}>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={pageTasks.map((task) => task.id)}
                strategy={verticalListSortingStrategy}
              >
                <Flex vertical gap={12}>
                  {pageTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdate}
                      onDelete={handleDelete}
                    />
                  ))}
                </Flex>
              </SortableContext>
            </DndContext>
            <Paginator
              page={currentPage}
              pageSize={TASKS_PAGE_SIZE}
              total={tasks.length}
              onPageChange={setPage}
            />
          </Flex>
        )}
      </Card>
    </Flex>
  );
}
