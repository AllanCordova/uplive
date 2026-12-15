import { z } from "zod";
import type { TaskInput } from "./task";
import { TASK_COLORS, TASK_PRIORITIES, TASK_STATUSES } from "./task";

export const taskInputSchema: z.ZodType<TaskInput> = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be 120 characters or fewer"),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2000 characters or fewer")
    .optional()
    .transform((value) => (value ? value : undefined)),
  status: z.enum(TASK_STATUSES).optional(),
  due_at: z.string().datetime({ offset: true }).nullable().optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  starred: z.boolean().optional(),
  color: z.enum(TASK_COLORS).optional(),
});
