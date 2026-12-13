import { Input, Select } from "antd";
import {
  HABIT_CATEGORIES,
  HABIT_CATEGORY_LABELS,
  type HabitCategory,
} from "../domain/habit";

export type HabitCategoryFilter = HabitCategory | "all";

type HabitTemplateFiltersProps = {
  query: string;
  category: HabitCategoryFilter;
  onQuery: (query: string) => void;
  onCategory: (category: HabitCategoryFilter) => void;
};

const CATEGORY_OPTIONS = HABIT_CATEGORIES.filter((category) => category !== "general").map(
  (category) => ({
    value: category,
    label: HABIT_CATEGORY_LABELS[category],
  }),
);

export function HabitTemplateFilters({
  query,
  category,
  onQuery,
  onCategory,
}: HabitTemplateFiltersProps) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row">
      <Input
        allowClear
        aria-label="Search ready habits"
        placeholder="Search ready habits"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        className="sm:flex-1"
      />
      <Select
        aria-label="Filter by category"
        value={category}
        onChange={onCategory}
        className="w-full sm:w-52"
        options={[{ value: "all", label: "All categories" }, ...CATEGORY_OPTIONS]}
      />
    </div>
  );
}
