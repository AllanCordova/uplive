import type { Task, TaskInput } from "./task";

export interface TaskGateway {
  list(): Promise<Task[]>;
  create(input: TaskInput): Promise<Task>;
  update(id: number, input: TaskInput): Promise<Task>;
  delete(id: number): Promise<void>;
  deleteAll(): Promise<void>;
  reorder(ids: number[]): Promise<Task[]>;
}
