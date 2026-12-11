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
import { Empty, Flex } from "antd";
import type { Task, TaskInput } from "../domain/task";
import { Paginator } from "../../components/paginator";
import { TASKS_PAGE_SIZE } from "./constants";
import { TaskItem } from "./task-item";

type TaskListBoardProps = {
  tasks: Task[];
  page: number;
  sortable: boolean;
  onPageChange: (page: number) => void;
  onTasksChange: (tasks: Task[]) => void;
  onReorder: (ids: number[]) => Promise<Task[]>;
  onUpdate: (id: number, input: TaskInput) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
};

export function TaskListBoard({
  tasks,
  page,
  sortable,
  onPageChange,
  onTasksChange,
  onReorder,
  onUpdate,
  onDelete,
}: TaskListBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const totalPages = Math.max(1, Math.ceil(tasks.length / TASKS_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * TASKS_PAGE_SIZE;
  const pageTasks = tasks.slice(pageStart, pageStart + TASKS_PAGE_SIZE);

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!sortable || !over || active.id === over.id) return;

    const oldIndex = pageTasks.findIndex((task) => task.id === active.id);
    const newIndex = pageTasks.findIndex((task) => task.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const previous = tasks;
    const reordered = arrayMove(
      tasks,
      pageStart + oldIndex,
      pageStart + newIndex,
    );
    onTasksChange(reordered);

    try {
      onTasksChange(await onReorder(reordered.map((task) => task.id)));
    } catch {
      onTasksChange(previous);
    }
  }

  if (tasks.length === 0) {
    return <Empty description="No tasks match these filters." />;
  }

  return (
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
                sortable={sortable}
                onUpdate={onUpdate}
                onDelete={onDelete}
              />
            ))}
          </Flex>
        </SortableContext>
      </DndContext>
      <Paginator
        page={currentPage}
        pageSize={TASKS_PAGE_SIZE}
        total={tasks.length}
        onPageChange={onPageChange}
      />
    </Flex>
  );
}
