import type { TaskListQuery, TaskPriority, TaskSort, TaskStatus } from "../domain/task";

export type StatusFilter = TaskStatus | "all";

export function toListQuery(filters: {
  status: StatusFilter;
  priority?: TaskPriority;
  starredOnly: boolean;
  sort: TaskSort;
}): TaskListQuery {
  return {
    status: filters.status === "all" ? undefined : filters.status,
    priority: filters.priority,
    starred: filters.starredOnly ? true : undefined,
    sort: filters.sort,
  };
}
