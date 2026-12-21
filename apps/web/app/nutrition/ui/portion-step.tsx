import { Button, Flex, InputNumber, Typography } from "antd";
import {
  MEAL_SLOT_LABELS,
  portionPresetsForUnit,
  scaleFoodPreview,
  type MealSlot,
  type ServingUnit,
} from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type PortionItem = {
  name: string;
  image_url: string | null;
  serving_size: number;
  serving_unit: ServingUnit;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

type PortionStepProps = {
  item: PortionItem;
  mealSlot: MealSlot;
  quantity: number;
  submitting: boolean;
  onChangeQuantity: (quantity: number) => void;
  onBack: () => void;
  onConfirm: () => void;
};

export function PortionStep({
  item,
  mealSlot,
  quantity,
  submitting,
  onChangeQuantity,
  onBack,
  onConfirm,
}: PortionStepProps) {
  const preview = scaleFoodPreview(item, quantity);
  return (
    <Flex vertical gap={16}>
      <div className="flex items-center gap-3 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3">
        <FoodThumbnail src={item.image_url} alt={item.name} size={46} />
        <div className="min-w-0">
          <Typography.Text strong className="!block truncate !text-sm !text-[#0f172a]">
            {item.name}
          </Typography.Text>
          <Typography.Text type="secondary" className="!block !text-xs tabular-nums">
            Per {item.serving_size} {item.serving_unit} · {Math.round(item.calories)} kcal
          </Typography.Text>
        </div>
      </div>

      <Flex vertical gap={8}>
        <Typography.Text type="secondary" className="!text-xs !font-medium">
          Portion
        </Typography.Text>
        <Flex align="center" gap={8} wrap>
          <InputNumber
            min={0.1}
            step={item.serving_unit === "unit" ? 0.5 : 10}
            value={quantity}
            suffix={<span className="text-xs font-medium text-[#64748b]">{item.serving_unit}</span>}
            className="!w-32"
            aria-label="Quantity"
            onChange={(value) => onChangeQuantity(Number(value) || 0)}
          />
          {portionPresetsForUnit(item.serving_unit).map((preset) => (
            <Button
              key={preset}
              type={quantity === preset ? "primary" : "default"}
              onClick={() => onChangeQuantity(preset)}
            >
              {preset} {item.serving_unit}
            </Button>
          ))}
        </Flex>
      </Flex>

      <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] p-3 text-center tabular-nums sm:grid-cols-4">
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Calories
          </Typography.Text>
          <Typography.Text strong className="!text-sm !font-bold !text-[#0f172a]">
            {Math.round(preview.calories)} kcal
          </Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Protein
          </Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">
            {preview.protein_g}g
          </Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Carbs
          </Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">
            {preview.carbs_g}g
          </Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary" className="!block !text-[11px]">
            Fat
          </Typography.Text>
          <Typography.Text strong className="!text-sm !text-[#0f172a]">
            {preview.fat_g}g
          </Typography.Text>
        </div>
      </div>

      <Flex justify="end" gap={8}>
        <Button onClick={onBack} disabled={submitting}>
          Back
        </Button>
        <Button type="primary" loading={submitting} disabled={quantity <= 0} onClick={onConfirm}>
          Add to {MEAL_SLOT_LABELS[mealSlot]}
        </Button>
      </Flex>
    </Flex>
  );
}
