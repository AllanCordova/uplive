import { z } from "zod";
import type { Task } from "../domain/task";

export const taskDtoSchema: z.ZodType<Task> = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  position: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const tasksDtoSchema = z.array(taskDtoSchema);
