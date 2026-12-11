import { z } from "zod";
import type { TaskInput } from "./task";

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
});
