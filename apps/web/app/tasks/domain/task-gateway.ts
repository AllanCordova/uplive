import type { Task, TaskInput, TaskListQuery } from "./task";

export interface TaskGateway {
  list(query?: TaskListQuery): Promise<Task[]>;
  create(input: TaskInput): Promise<Task>;
  update(id: number, input: TaskInput): Promise<Task>;
  delete(id: number): Promise<void>;
  deleteAll(): Promise<void>;
  reorder(ids: number[]): Promise<Task[]>;
}
