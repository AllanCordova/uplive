import type { TaskGateway } from "../domain/task-gateway";
import type { Task, TaskListQuery } from "../domain/task";

export type ListTasks = (query?: TaskListQuery) => Promise<Task[]>;

export function createListTasks(gateway: TaskGateway): ListTasks {
  return (query) => gateway.list(query);
}
