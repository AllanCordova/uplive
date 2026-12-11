import type { TaskGateway } from "../domain/task-gateway";
import type { Task, TaskInput } from "../domain/task";

export type UpdateTask = (id: number, input: TaskInput) => Promise<Task>;

export function createUpdateTask(gateway: TaskGateway): UpdateTask {
  return (id, input) => gateway.update(id, input);
}
