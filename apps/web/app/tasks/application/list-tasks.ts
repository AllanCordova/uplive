import type { TaskGateway } from "../domain/task-gateway";
import type { Task } from "../domain/task";

export type ListTasks = () => Promise<Task[]>;

export function createListTasks(gateway: TaskGateway): ListTasks {
  return () => gateway.list();
}
