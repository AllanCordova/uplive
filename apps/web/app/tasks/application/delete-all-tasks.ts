import type { TaskGateway } from "../domain/task-gateway";

export type DeleteAllTasks = () => Promise<void>;

export function createDeleteAllTasks(gateway: TaskGateway): DeleteAllTasks {
  return () => gateway.deleteAll();
}
