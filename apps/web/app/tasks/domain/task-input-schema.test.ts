import { describe, expect, it } from "vitest";
import { taskInputSchema } from "./task-input-schema";

describe("taskInputSchema", () => {
  it("requires a non-empty title", () => {
    const result = taskInputSchema.safeParse({ title: "   " });
    expect(result.success).toBe(false);
  });

  it("clears blank description and keeps planner fields", () => {
    const result = taskInputSchema.parse({
      title: "Task",
      description: "  ",
      priority: "high",
      starred: true,
      due_at: null,
    });
    expect(result).toEqual({
      title: "Task",
      description: undefined,
      priority: "high",
      starred: true,
      due_at: null,
    });
  });
});
