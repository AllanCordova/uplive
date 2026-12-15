import { DeleteOutlined } from "@ant-design/icons";
import { App, Button, Card, Flex, Typography } from "antd";
import { useState } from "react";
import type { TaskServices } from "../composition";
import type { Task, TaskInput, TaskPriority, TaskSort } from "../domain/task";
import { TASKS_PAGE_SIZE } from "./constants";
import { TaskForm } from "./task-form";
import { TaskListBoard } from "./task-list-board";
import { TaskListFilters } from "./task-list-filters";
import { toListQuery, type StatusFilter } from "./to-list-query";

type TaskListProps = {
  initialTasks: Task[];
  services: TaskServices;
};

export function TaskList({ initialTasks, services }: TaskListProps) {
  const { modal, message } = App.useApp();
  const [tasks, setTasks] = useState(initialTasks);
  const [page, setPage] = useState(1);
  const [deletingAll, setDeletingAll] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [priority, setPriority] = useState<TaskPriority | undefined>();
  const [starredOnly, setStarredOnly] = useState(false);
  const [sort, setSort] = useState<TaskSort>("position");

  async function reload(next: {
    status: StatusFilter;
    priority?: TaskPriority;
    starredOnly: boolean;
    sort: TaskSort;
  } = { status, priority, starredOnly, sort }) {
    setTasks(await services.listTasks(toListQuery(next)));
    setPage(1);
  }

  async function handleUpdate(id: number, input: TaskInput) {
    const updated = await services.updateTask(id, input);
    setTasks((current) => {
      const mapped = current.map((task) => (task.id === id ? updated : task));
      if (status !== "all" && updated.status !== status) {
        return mapped.filter((task) => task.id !== id);
      }
      return mapped;
    });
  }

  async function handleDelete(id: number) {
    await services.deleteTask(id);
    setTasks((current) => {
      const next = current.filter((task) => task.id !== id);
      setPage((value) =>
        Math.min(value, Math.max(1, Math.ceil(next.length / TASKS_PAGE_SIZE))),
      );
      return next;
    });
    message.success("Task deleted");
  }

  function confirmDeleteAll() {
    modal.confirm({
      title: "Delete all tasks?",
      content: "This permanently removes every task for your account.",
      okText: "Delete all",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        setDeletingAll(true);
        try {
          await services.deleteAllTasks();
          setTasks([]);
          setPage(1);
          message.success("All tasks deleted");
        } finally {
          setDeletingAll(false);
        }
      },
    });
  }

  return (
    <Flex vertical gap={24}>
      <Card title="New plan" className="shadow-sm">
        <TaskForm
          submitLabel="Add to schedule"
          onSubmit={async (input) => {
            await services.createTask(input);
            await reload();
          }}
        />
      </Card>

      <Card
        className="shadow-sm"
        title={
          <Flex align="baseline" gap={8}>
            <span>Today&apos;s list</span>
            <Typography.Text type="secondary">{tasks.length}</Typography.Text>
          </Flex>
        }
        extra={
          <Button
            danger
            icon={<DeleteOutlined />}
            loading={deletingAll}
            onClick={confirmDeleteAll}
          >
            Delete all
          </Button>
        }
      >
        <Flex vertical gap={16}>
          <TaskListFilters
            status={status}
            priority={priority}
            starredOnly={starredOnly}
            sort={sort}
            onChange={async (next) => {
              setStatus(next.status);
              setPriority(next.priority);
              setStarredOnly(next.starredOnly);
              setSort(next.sort);
              await reload(next);
            }}
          />
          <TaskListBoard
            tasks={tasks}
            page={page}
            sortable={sort === "position"}
            onPageChange={setPage}
            onTasksChange={setTasks}
            onReorder={services.reorderTasks}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </Flex>
      </Card>
    </Flex>
  );
}
