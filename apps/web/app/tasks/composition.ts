import { api } from "../lib/api-client";
import { createCreateTask } from "./application/create-task";
import { createDeleteAllTasks } from "./application/delete-all-tasks";
import { createDeleteTask } from "./application/delete-task";
import { createListTasks } from "./application/list-tasks";
import { createReorderTasks } from "./application/reorder-tasks";
import { createUpdateTask } from "./application/update-task";
import type { TaskGateway } from "./domain/task-gateway";
import { HttpTaskGateway } from "./infrastructure/http-task-gateway";

export type TaskServices = {
  listTasks: ReturnType<typeof createListTasks>;
  createTask: ReturnType<typeof createCreateTask>;
  updateTask: ReturnType<typeof createUpdateTask>;
  deleteTask: ReturnType<typeof createDeleteTask>;
  deleteAllTasks: ReturnType<typeof createDeleteAllTasks>;
  reorderTasks: ReturnType<typeof createReorderTasks>;
};

export function createTaskServices(
  gateway: TaskGateway = new HttpTaskGateway(api),
): TaskServices {
  return {
    listTasks: createListTasks(gateway),
    createTask: createCreateTask(gateway),
    updateTask: createUpdateTask(gateway),
    deleteTask: createDeleteTask(gateway),
    deleteAllTasks: createDeleteAllTasks(gateway),
    reorderTasks: createReorderTasks(gateway),
  };
}

export const taskServices = createTaskServices();
