import { afterEach, describe, expect, it, vi } from "vitest";
import { api } from "../lib/api-client";
import { createTask, deleteAllTasks, listTasks, reorderTasks } from "./api";

const sampleTask = {
  id: 1,
  title: "One",
  description: null,
  position: 0,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("tasks api", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists tasks from the API", async () => {
    const get = vi.spyOn(api, "get").mockResolvedValue({ data: [sampleTask] });

    await expect(listTasks()).resolves.toEqual([sampleTask]);
    expect(get).toHaveBeenCalledWith("/tasks");
  });

  it("creates a task", async () => {
    const created = { ...sampleTask, id: 2, title: "New", description: "Note" };
    const post = vi.spyOn(api, "post").mockResolvedValue({ data: created });

    await expect(
      createTask({ title: "New", description: "Note" }),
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

    await expect(reorderTasks([2, 1])).resolves.toEqual(ordered);
    expect(patch).toHaveBeenCalledWith("/tasks/reorder", { ids: [2, 1] });
  });

  it("deletes all tasks", async () => {
    const del = vi.spyOn(api, "delete").mockResolvedValue({ data: undefined });

    await expect(deleteAllTasks()).resolves.toBeUndefined();
    expect(del).toHaveBeenCalledWith("/tasks/all");
  });
});
