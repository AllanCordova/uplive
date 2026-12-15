import type { TaskGateway } from "../domain/task-gateway";
import type { Task, TaskInput } from "../domain/task";

export type CreateTask = (input: TaskInput) => Promise<Task>;

export function createCreateTask(gateway: TaskGateway): CreateTask {
  return (input) => gateway.create(input);
}
