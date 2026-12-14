import { SearchOutlined } from "@ant-design/icons";
import { Button, Empty, Flex, Input, InputNumber, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import { MEAL_SLOT_LABELS, type MealSlot } from "../domain/nutrition";
import {
  SERVING_MULTIPLIERS,
  scaleSavedMealPreview,
  type SavedMeal,
} from "../domain/saved-meal";

type SavedMealsPickerProps = {
  mealSlot: MealSlot;
  savedMeals: SavedMeal[];
  onLogSavedMeal: (meal: SavedMeal, servings: number) => Promise<void>;
  onDone: () => void;
};

export function SavedMealsPicker({
  mealSlot,
  savedMeals,
  onLogSavedMeal,
  onDone,
}: SavedMealsPickerProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SavedMeal | null>(null);
  const [servings, setServings] = useState<number>(1);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return savedMeals;
    return savedMeals.filter(
      (meal) =>
        meal.name.toLowerCase().includes(term) ||
        meal.items.some((item) => item.name.toLowerCase().includes(term)),
    );
  }, [savedMeals, query]);

  async function confirmLog() {
    if (!selected || servings <= 0) return;
    setSubmitting(true);
    try {
      await onLogSavedMeal(selected, servings);
      setSelected(null);
      setQuery("");
      onDone();
    } finally {
      setSubmitting(false);
    }
  }

  if (selected) {
    const preview = scaleSavedMealPreview(selected, servings);
    return (
      <Flex vertical gap={14}>
        <div>
          <Typography.Text strong className="!block !text-base">
            {selected.name}
          </Typography.Text>
          <Typography.Text type="secondary" className="!block !text-xs">
            {selected.items.map((item) => `${item.name} (${item.quantity}${item.unit})`).join(" · ")}
          </Typography.Text>
        </div>

        <Flex vertical gap={8}>
          <Typography.Text type="secondary" className="!text-xs">
            Servings to log
          </Typography.Text>
          <Flex align="center" gap={8} wrap>
            {SERVING_MULTIPLIERS.map((multiplier) => (
              <Button
                key={multiplier}
                type={servings === multiplier ? "primary" : "default"}
                onClick={() => setServings(multiplier)}
              >
                {multiplier}×
              </Button>
            ))}
            <InputNumber
              min={0.25}
              step={0.25}
              value={servings}
              suffix={<span className="text-xs text-[#64748b]">serv</span>}
              className="!w-28"
              aria-label="Custom servings"
              onChange={(value) => setServings(Number(value) || 0)}
            />
          </Flex>
        </Flex>

        <div className="rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3.5 py-2.5 tabular-nums">
          <Typography.Text className="!text-sm !text-[#0f172a]">
            <strong>{Math.round(preview.calories)} kcal</strong> · P {preview.protein_g}g · C{" "}
            {preview.carbs_g}g · F {preview.fat_g}g
          </Typography.Text>
        </div>

        <Flex justify="end" gap={8}>
          <Button onClick={() => setSelected(null)} disabled={submitting}>
            Back
          </Button>
          <Button
            type="primary"
            loading={submitting}
            disabled={servings <= 0}
            onClick={() => void confirmLog()}
          >
            Add to {MEAL_SLOT_LABELS[mealSlot]}
          </Button>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex vertical gap={12}>
      <Input
        prefix={<SearchOutlined className="text-[#64748b]" />}
        placeholder="Search saved meals…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        allowClear
      />
      {filtered.length === 0 ? (
        <Empty description="No saved meals yet. Create one or save any meal block from your diary." />
      ) : (
        <Flex vertical gap={8} className="max-h-72 overflow-y-auto">
          {filtered.map((meal) => (
            <button
              key={meal.id}
              type="button"
              onClick={() => {
                setSelected(meal);
                setServings(1);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3 py-2.5 text-left transition-colors hover:border-[#007aff]/40 hover:bg-[#eff6ff]/60"
            >
              <div className="min-w-0">
                <Flex align="center" gap={6}>
                  <Typography.Text strong className="truncate">
                    {meal.name}
                  </Typography.Text>
                  <Tag className="!m-0 !text-[10px] tabular-nums">
                    {meal.items.length} {meal.items.length === 1 ? "item" : "items"}
                  </Tag>
                </Flex>
                <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                  1 serving · {Math.round(meal.per_serving.calories)} kcal · P{" "}
                  {meal.per_serving.protein_g}g · C {meal.per_serving.carbs_g}g · F{" "}
                  {meal.per_serving.fat_g}g
                </Typography.Text>
              </div>
              <Typography.Text className="shrink-0 !text-xs font-semibold !text-[#007aff]">
                Select
              </Typography.Text>
            </button>
          ))}
        </Flex>
      )}
    </Flex>
  );
}
