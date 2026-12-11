import { Flex, Select, Switch, Typography } from "antd";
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
    <Flex wrap gap={12} align="center">
      <Select
        aria-label="Filter by status"
        value={status}
        className="min-w-36"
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
        className="min-w-36"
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
        className="min-w-40"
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
      <Flex align="center" gap={8}>
        <Switch
          checked={starredOnly}
          onChange={(checked) =>
            onChange({ status, priority, starredOnly: checked, sort })
          }
        />
        <Typography.Text type="secondary">Important only</Typography.Text>
      </Flex>
    </Flex>
  );
}
