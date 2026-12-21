import { Select, Switch, Typography } from "antd";
import type { TaskPriority, TaskSort } from "../domain/task";
import { TASK_PRIORITIES, TASK_SORTS } from "../domain/task";
import type { StatusFilter } from "./to-list-query";

type TaskListFiltersProps = {
  status: StatusFilter;
  priority?: TaskPriority;
  starredOnly: boolean;
  sort: TaskSort;
  onChange: (next: {
    status: StatusFilter;
    priority?: TaskPriority;
    starredOnly: boolean;
    sort: TaskSort;
  }) => void;
};

export function TaskListFilters({
  status,
  priority,
  starredOnly,
  sort,
  onChange,
}: TaskListFiltersProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
      <Select
        aria-label="Filter by status"
        value={status}
        className="w-full sm:w-36"
        options={[
          { value: "pending", label: "Pending" },
          { value: "completed", label: "Completed" },
          { value: "all", label: "All" },
        ]}
        onChange={(value: StatusFilter) =>
          onChange({ status: value, priority, starredOnly, sort })
        }
      />
      <Select
        aria-label="Filter by priority"
        allowClear
        placeholder="Priority"
        value={priority}
        className="w-full sm:w-36"
        options={TASK_PRIORITIES.filter((value) => value !== "none").map((value) => ({
          value,
          label: value[0].toUpperCase() + value.slice(1),
        }))}
        onChange={(value?: TaskPriority) =>
          onChange({ status, priority: value, starredOnly, sort })
        }
      />
      <Select
        aria-label="Sort tasks"
        value={sort}
        className="w-full sm:w-40"
        options={TASK_SORTS.map((value) => ({
          value,
          label:
            value === "due_at"
              ? "Due date"
              : value === "created_at"
                ? "Created"
                : value[0].toUpperCase() + value.slice(1),
        }))}
        onChange={(value: TaskSort) =>
          onChange({ status, priority, starredOnly, sort: value })
        }
      />
      <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e4d9c4] bg-white/60 px-2.5 py-1 sm:border-0 sm:bg-transparent sm:p-0">
        <Typography.Text type="secondary" className="!text-xs sm:!text-sm">
          Important only
        </Typography.Text>
        <Switch
          size="small"
          checked={starredOnly}
          aria-label="Important only"
          onChange={(checked) =>
            onChange({ status, priority, starredOnly: checked, sort })
          }
        />
      </div>
    </div>
  );
}
