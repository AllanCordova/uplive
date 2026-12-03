import { api } from "../lib/api-client";
import { z } from "zod";
import { taskSchema, type Task, type TaskInput } from "./schema";

const tasksSchema = z.array(taskSchema);

export async function listTasks(): Promise<Task[]> {
  const { data } = await api.get("/tasks");
  return tasksSchema.parse(data);
}

export async function createTask(task: TaskInput): Promise<Task> {
  const { data } = await api.post("/tasks", { task });
  return taskSchema.parse(data);
}

export async function updateTask(id: number, task: TaskInput): Promise<Task> {
  const { data } = await api.patch(`/tasks/${id}`, { task });
  return taskSchema.parse(data);
}

export async function deleteTask(id: number): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function deleteAllTasks(): Promise<void> {
  await api.delete("/tasks/all");
}

export async function reorderTasks(ids: number[]): Promise<Task[]> {
  const { data } = await api.patch("/tasks/reorder", { ids });
  return tasksSchema.parse(data);
}
