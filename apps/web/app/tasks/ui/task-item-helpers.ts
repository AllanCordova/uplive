import type { Task, TaskInput } from "../domain/task";

export function dueParts(dueAt: string) {
  const due = new Date(dueAt);
  return {
    date: due.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    }),
    time: due.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }),
  };
}

export function taskPatch(task: Task, patch: Partial<TaskInput>): TaskInput {
  return {
    title: task.title,
    description: task.description ?? undefined,
    status: task.status,
    due_at: task.due_at,
    priority: task.priority,
    starred: task.starred,
    color: task.color,
    ...patch,
  };
}
