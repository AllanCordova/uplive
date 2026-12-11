import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../../lib/api-client";
import { HttpTaskGateway } from "./http-task-gateway";

const sampleTask = {
  id: 1,
  title: "One",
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

describe("HttpTaskGateway", () => {
  const gateway = new HttpTaskGateway(api);

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists tasks from the API", async () => {
    const get = vi.spyOn(api, "get").mockResolvedValue({ data: [sampleTask] });

    await expect(gateway.list({ status: "pending" })).resolves.toEqual([sampleTask]);
    expect(get).toHaveBeenCalledWith("/tasks", { params: { status: "pending" } });
  });

  it("creates a task", async () => {
    const created = { ...sampleTask, id: 2, title: "New", description: "Note" };
    const post = vi.spyOn(api, "post").mockResolvedValue({ data: created });

    await expect(
      gateway.create({ title: "New", description: "Note" }),
    ).resolves.toEqual(created);
    expect(post).toHaveBeenCalledWith("/tasks", {
      task: { title: "New", description: "Note" },
    });
  });

  it("reorders tasks", async () => {
    const ordered = [
      { ...sampleTask, id: 2, title: "B", position: 0 },
      { ...sampleTask, id: 1, title: "A", position: 1 },
    ];
    const patch = vi.spyOn(api, "patch").mockResolvedValue({ data: ordered });

    await expect(gateway.reorder([2, 1])).resolves.toEqual(ordered);
    expect(patch).toHaveBeenCalledWith("/tasks/reorder", { ids: [2, 1] });
  });

  it("deletes all tasks", async () => {
    const del = vi.spyOn(api, "delete").mockResolvedValue({ data: undefined });

    await expect(gateway.deleteAll()).resolves.toBeUndefined();
    expect(del).toHaveBeenCalledWith("/tasks/all");
  });
});
