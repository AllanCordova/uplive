import { SearchOutlined } from "@ant-design/icons";
import { Button, Empty, Flex, Input, InputNumber, Tag, Typography } from "antd";
import { useMemo, useState } from "react";
import {
  MEAL_SLOT_LABELS,
  scaleFoodPreview,
  type Food,
  type MealSlot,
} from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type MyFoodsPickerProps = {
  mealSlot: MealSlot;
  foods: Food[];
  onLogFood: (food: Food, quantity: number) => Promise<void>;
  onDone: () => void;
};

export function MyFoodsPicker({ mealSlot, foods, onLogFood, onDone }: MyFoodsPickerProps) {
  const [query, setQuery] = useState("");
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [quantity, setQuantity] = useState<number>(100);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return foods;
    return foods.filter(
      (food) =>
        food.name.toLowerCase().includes(term) ||
        (food.brand ?? "").toLowerCase().includes(term),
    );
  }, [foods, query]);

  const preview = selectedFood ? scaleFoodPreview(selectedFood, quantity) : null;

  function pickFood(food: Food) {
    setSelectedFood(food);
    setQuantity(food.serving_size);
  }

  async function confirmFood() {
    if (!selectedFood || quantity <= 0) return;
    setSubmitting(true);
    try {
      await onLogFood(selectedFood, quantity);
      setSelectedFood(null);
      setQuery("");
      onDone();
    } finally {
      setSubmitting(false);
    }
  }

  if (selectedFood) {
    return (
      <Flex vertical gap={14}>
        <Flex align="center" gap={12}>
          <FoodThumbnail src={selectedFood.image_url} alt={selectedFood.name} size={44} />
          <div className="min-w-0">
            <Typography.Text strong className="!block truncate !text-base">
              {selectedFood.name}
            </Typography.Text>
            <Typography.Text type="secondary" className="!block !text-xs">
              Base: {selectedFood.serving_size} {selectedFood.serving_unit} ·{" "}
              {Math.round(selectedFood.calories)} kcal
            </Typography.Text>
          </div>
        </Flex>
        <Flex align="center" gap={10} wrap>
          <InputNumber
            size="large"
            min={0.1}
            value={quantity}
            addonAfter={selectedFood.serving_unit}
            className="w-44"
            aria-label="Quantity"
            onChange={(value) => setQuantity(Number(value) || 0)}
          />
          {preview ? (
            <Typography.Text className="!text-sm tabular-nums !text-[#0f172a]">
              <strong>{Math.round(preview.calories)} kcal</strong> · P {preview.protein_g}g · C{" "}
              {preview.carbs_g}g · F {preview.fat_g}g
            </Typography.Text>
          ) : null}
        </Flex>
        <Flex justify="end" gap={8}>
          <Button onClick={() => setSelectedFood(null)} disabled={submitting}>
            Back
          </Button>
          <Button
            type="primary"
            loading={submitting}
            disabled={quantity <= 0}
            onClick={() => void confirmFood()}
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
        placeholder="Search your foods…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        allowClear
      />
      {filtered.length === 0 ? (
        <Empty description="No matching foods." />
      ) : (
        <Flex vertical gap={8} className="max-h-72 overflow-y-auto">
          {filtered.map((food) => (
            <button
              key={food.id}
              type="button"
              onClick={() => pickFood(food)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3 py-2.5 text-left transition-colors hover:border-[#007aff]/40 hover:bg-[#eff6ff]/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <FoodThumbnail src={food.image_url} alt={food.name} size={40} />
                <div className="min-w-0">
                  <Flex align="center" gap={6}>
                    <Typography.Text strong className="truncate">
                      {food.name}
                    </Typography.Text>
                    {food.recent ? (
                      <Tag color="blue" className="!m-0 !text-[10px]">
                        Recent
                      </Tag>
                    ) : null}
                  </Flex>
                  <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
                    {food.serving_size} {food.serving_unit} · {Math.round(food.calories)} kcal · P{" "}
                    {food.protein_g}g · C {food.carbs_g}g · F {food.fat_g}g
                  </Typography.Text>
                </div>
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
