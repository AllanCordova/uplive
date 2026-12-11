import type { TaskGateway } from "../domain/task-gateway";
import type { Task } from "../domain/task";

export type ReorderTasks = (ids: number[]) => Promise<Task[]>;

export function createReorderTasks(gateway: TaskGateway): ReorderTasks {
  return (ids) => gateway.reorder(ids);
}
