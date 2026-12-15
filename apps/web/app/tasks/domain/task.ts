export const TASK_STATUSES = ["pending", "completed"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["none", "low", "medium", "high"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const TASK_COLORS = [
  "none",
  "red",
  "orange",
  "yellow",
  "green",
  "blue",
  "purple",
  "gray",
] as const;
export type TaskColor = (typeof TASK_COLORS)[number];

export const TASK_SORTS = ["position", "due_at", "priority", "created_at"] as const;
export type TaskSort = (typeof TASK_SORTS)[number];

export const TASK_DUE_PRESETS = ["today", "overdue"] as const;
export type TaskDuePreset = (typeof TASK_DUE_PRESETS)[number];

export type Task = {
  id: number;
  title: string;
  description: string | null;
  position: number;
  status: TaskStatus;
  completed_at: string | null;
  due_at: string | null;
  priority: TaskPriority;
  starred: boolean;
  color: TaskColor;
  created_at: string;
  updated_at: string;
};

export type TaskInput = {
  title: string;
  description?: string;
  status?: TaskStatus;
  due_at?: string | null;
  priority?: TaskPriority;
  starred?: boolean;
  color?: TaskColor;
};

export type TaskListQuery = {
  status?: TaskStatus;
  priority?: TaskPriority;
  starred?: boolean;
  due?: TaskDuePreset;
  due_before?: string;
  due_after?: string;
  sort?: TaskSort;
};
