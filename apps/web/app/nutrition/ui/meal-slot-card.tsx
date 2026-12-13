import { CopyOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, Flex, InputNumber, Popconfirm, Typography } from "antd";
import { useState } from "react";
import { MEAL_SLOT_LABELS, type MealEntry, type MealSlot } from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type MealSlotCardProps = {
  slot: MealSlot;
  entries: MealEntry[];
  busy: boolean;
  onAdd: (slot: MealSlot) => void;
  onCopySlot: (slot: MealSlot) => void;
  onUpdateQuantity: (entry: MealEntry, quantity: number) => Promise<void>;
  onDelete: (entryId: number) => Promise<void>;
};

export function MealSlotCard({
  slot,
  entries,
  busy,
  onAdd,
  onCopySlot,
  onUpdateQuantity,
  onDelete,
}: MealSlotCardProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftQty, setDraftQty] = useState<number>(1);
  const slotKcal = Math.round(entries.reduce((sum, entry) => sum + entry.calories, 0));
  const slotProtein = Math.round(entries.reduce((sum, entry) => sum + entry.protein_g, 0));

  async function saveQuantity(entry: MealEntry) {
    if (draftQty <= 0) return;
    await onUpdateQuantity(entry, draftQty);
    setEditingId(null);
  }

  return (
    <Card
      className="shadow-sm"
      title={
        <Flex align="baseline" gap={10}>
          <span>{MEAL_SLOT_LABELS[slot]}</span>
          <Typography.Text type="secondary" className="!text-xs !font-normal tabular-nums">
            {slotKcal} kcal · {slotProtein}g P
          </Typography.Text>
        </Flex>
      }
      extra={
        <Flex align="center" gap={6}>
          <Button
            size="small"
            icon={<CopyOutlined />}
            disabled={busy}
            aria-label={`Copy ${MEAL_SLOT_LABELS[slot]} from previous day`}
            onClick={() => onCopySlot(slot)}
          >
            Copy prev
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            disabled={busy}
            aria-label={`Add to ${MEAL_SLOT_LABELS[slot]}`}
            onClick={() => onAdd(slot)}
          >
            Add
          </Button>
        </Flex>
      }
    >
      {entries.length === 0 ? (
        <Typography.Text type="secondary" className="!text-sm">
          Nothing logged for {MEAL_SLOT_LABELS[slot].toLowerCase()} yet.
        </Typography.Text>
      ) : (
        <Flex vertical gap={8}>
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-900/[0.05] bg-[#f8fafc] px-3 py-2.5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                {entry.image_url ? (
                  <FoodThumbnail src={entry.image_url} alt={entry.name} size={40} />
                ) : null}
                <div className="min-w-0 flex-1">
                  <Typography.Text strong className="!block truncate !text-[#0f172a]">
                    {entry.name}
                  </Typography.Text>
                  <Typography.Text type="secondary" className="!text-xs tabular-nums">
                    {entry.quantity} {entry.unit} · <strong>{Math.round(entry.calories)} kcal</strong> · P{" "}
                    {entry.protein_g}g · C {entry.carbs_g}g · F {entry.fat_g}g
                  </Typography.Text>
                </div>
              </div>

              <Flex align="center" gap={6}>
                {entry.food_id && editingId === entry.id ? (
                  <>
                    <InputNumber
                      size="small"
                      min={0.1}
                      value={draftQty}
                      className="w-20"
                      onChange={(value) => setDraftQty(Number(value) || 0)}
                    />
                    <Button size="small" type="primary" onClick={() => void saveQuantity(entry)}>
                      Save
                    </Button>
                    <Button size="small" onClick={() => setEditingId(null)}>
                      Cancel
                    </Button>
                  </>
                ) : entry.food_id ? (
                  <Button
                    size="small"
                    type="text"
                    disabled={busy}
                    onClick={() => {
                      setEditingId(entry.id);
                      setDraftQty(entry.quantity);
                    }}
                  >
                    {entry.quantity} {entry.unit}
                  </Button>
                ) : null}

                <Popconfirm
                  title="Remove this entry?"
                  okText="Remove"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => void onDelete(entry.id)}
                >
                  <Button
                    type="text"
                    size="small"
                    danger
                    disabled={busy}
                    icon={<DeleteOutlined />}
                    aria-label={`Remove ${entry.name}`}
                  />
                </Popconfirm>
              </Flex>
            </div>
          ))}
        </Flex>
      )}
    </Card>
  );
}
