import type { AxiosInstance } from "axios";
import type { TaskGateway } from "../domain/task-gateway";
import type { Task, TaskInput, TaskListQuery } from "../domain/task";
import { taskDtoSchema, tasksDtoSchema } from "./task-dto-schema";

export class HttpTaskGateway implements TaskGateway {
  constructor(private readonly http: AxiosInstance) {}

  async list(query: TaskListQuery = {}): Promise<Task[]> {
    const { data } = await this.http.get("/tasks", { params: query });
    return tasksDtoSchema.parse(data);
  }

  async create(input: TaskInput): Promise<Task> {
    const { data } = await this.http.post("/tasks", { task: input });
    return taskDtoSchema.parse(data);
  }

  async update(id: number, input: TaskInput): Promise<Task> {
    const { data } = await this.http.patch(`/tasks/${id}`, { task: input });
    return taskDtoSchema.parse(data);
  }

  async delete(id: number): Promise<void> {
    await this.http.delete(`/tasks/${id}`);
  }

  async deleteAll(): Promise<void> {
    await this.http.delete("/tasks/all");
  }

  async reorder(ids: number[]): Promise<Task[]> {
    const { data } = await this.http.patch("/tasks/reorder", { ids });
    return tasksDtoSchema.parse(data);
  }
}
