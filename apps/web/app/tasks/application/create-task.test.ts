import { describe, expect, it, vi } from "vitest";
import type { TaskGateway } from "../domain/task-gateway";
import { createCreateTask } from "./create-task";

describe("createCreateTask", () => {
  it("delegates to the gateway", async () => {
    const created = {
      id: 1,
      title: "Buy milk",
      description: null,
      position: 0,
      status: "pending" as const,
      completed_at: null,
      due_at: null,
      priority: "none" as const,
      starred: false,
      color: "none" as const,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    };
    const gateway: TaskGateway = {
      list: vi.fn(),
      create: vi.fn().mockResolvedValue(created),
      update: vi.fn(),
      delete: vi.fn(),
      deleteAll: vi.fn(),
      reorder: vi.fn(),
    };

    const createTask = createCreateTask(gateway);
    await expect(createTask({ title: "Buy milk" })).resolves.toEqual(created);
    expect(gateway.create).toHaveBeenCalledWith({ title: "Buy milk" });
  });
});
