import type { TaskGateway } from "../domain/task-gateway";

export type DeleteTask = (id: number) => Promise<void>;

export function createDeleteTask(gateway: TaskGateway): DeleteTask {
  return (id) => gateway.delete(id);
}
