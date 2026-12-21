import { ArrowDownOutlined, ArrowUpOutlined, DeleteOutlined } from "@ant-design/icons";
import { Button, Flex, InputNumber, Typography } from "antd";
import type { MacroTotals } from "../domain/nutrition";
import type { SavedMealDraftItem } from "./saved-meal-draft";

type SavedMealIngredientRowProps = {
  item: SavedMealDraftItem;
  macros: MacroTotals;
  isFirst: boolean;
  isLast: boolean;
  onChangeQuantity: (quantity: number) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

export function SavedMealIngredientRow({
  item,
  macros,
  isFirst,
  isLast,
  onChangeQuantity,
  onMoveUp,
  onMoveDown,
  onRemove,
}: SavedMealIngredientRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-900/[0.06] bg-[#f8fafc] px-3 py-2">
      <div className="min-w-0 flex-1">
        <Typography.Text strong className="!block truncate !text-sm">
          {item.name}
        </Typography.Text>
        <Typography.Text type="secondary" className="!text-xs tabular-nums">
          {Math.round(macros.calories)} kcal · P {macros.protein_g}g · C {macros.carbs_g}g · F{" "}
          {macros.fat_g}g
        </Typography.Text>
      </div>
      <Flex align="center" gap={4} className="w-full justify-between sm:w-auto sm:justify-end">
        <InputNumber
          size="small"
          min={0.1}
          value={item.quantity}
          suffix={<span className="text-[11px] text-[#64748b]">{item.unit}</span>}
          className="!w-24"
          aria-label={`${item.name} quantity`}
          onChange={(value) => onChangeQuantity(Number(value) || 0)}
        />
        <Button
          size="small"
          type="text"
          disabled={isFirst}
          icon={<ArrowUpOutlined />}
          aria-label={`Move ${item.name} up`}
          onClick={onMoveUp}
        />
        <Button
          size="small"
          type="text"
          disabled={isLast}
          icon={<ArrowDownOutlined />}
          aria-label={`Move ${item.name} down`}
          onClick={onMoveDown}
        />
        <Button
          size="small"
          type="text"
          danger
          icon={<DeleteOutlined />}
          aria-label={`Remove ${item.name}`}
          onClick={onRemove}
        />
      </Flex>
    </div>
  );
}
