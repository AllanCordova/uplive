import { z } from "zod";
import type { Task } from "../domain/task";
import { TASK_COLORS, TASK_PRIORITIES, TASK_STATUSES } from "../domain/task";

export const taskDtoSchema: z.ZodType<Task> = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  position: z.number(),
  status: z.enum(TASK_STATUSES),
  completed_at: z.string().nullable(),
  due_at: z.string().nullable(),
  priority: z.enum(TASK_PRIORITIES),
  starred: z.boolean(),
  color: z.enum(TASK_COLORS),
  created_at: z.string(),
  updated_at: z.string(),
});

export const tasksDtoSchema = z.array(taskDtoSchema);
