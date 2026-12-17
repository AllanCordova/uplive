import { Button } from "antd";
import { FOOD_GROUP_LABELS, FOOD_GROUPS, type FoodGroup } from "../domain/nutrition";

type FoodGroupFilterProps = {
  value: FoodGroup | "";
  onChange: (group: FoodGroup | "") => void;
};

export function FoodGroupFilter({ value, onChange }: FoodGroupFilterProps) {
  const options = [{ id: "", label: "All" }, ...FOOD_GROUPS.map((group) => ({ id: group, label: FOOD_GROUP_LABELS[group] }))];

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option.id || "all"}
          size="small"
          type={value === option.id ? "primary" : "default"}
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id as FoodGroup | "")}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
