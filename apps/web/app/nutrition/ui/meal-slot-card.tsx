import { BookOutlined, CopyOutlined, DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Popconfirm, Tooltip, Typography } from "antd";
import { MEAL_SLOT_LABELS, type MealEntry, type MealSlot } from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type MealSlotCardProps = {
  slot: MealSlot;
  entries: MealEntry[];
  busy: boolean;
  onAdd: (slot: MealSlot) => void;
  onCopySlot: (slot: MealSlot) => void;
  onSaveAsMeal: (slot: MealSlot, entries: MealEntry[]) => void;
  onEditPortion: (entry: MealEntry) => void;
  onDelete: (entryId: number) => Promise<void>;
};

export function MealSlotCard({
  slot,
  entries,
  busy,
  onAdd,
  onCopySlot,
  onSaveAsMeal,
  onEditPortion,
  onDelete,
}: MealSlotCardProps) {
  const slotKcal = Math.round(entries.reduce((sum, entry) => sum + entry.calories, 0));
  const slotProtein = Math.round(entries.reduce((sum, entry) => sum + entry.protein_g, 0));
  const label = MEAL_SLOT_LABELS[slot];

  return (
    <Card
      className="shadow-sm"
      title={
        <Flex align="baseline" gap={10} wrap>
          <span>{label}</span>
          <Typography.Text type="secondary" className="!text-xs !font-normal tabular-nums">
            <strong className="font-bold text-[#0f172a]">{slotKcal} kcal</strong> · {slotProtein}g P
          </Typography.Text>
        </Flex>
      }
      extra={
        <Flex align="center" gap={6} wrap>
          {entries.length > 0 ? (
            <Button
              size="small"
              icon={<BookOutlined />}
              disabled={busy}
              aria-label={`Save ${label} as template`}
              onClick={() => onSaveAsMeal(slot, entries)}
            >
              Save meal
            </Button>
          ) : null}
          <Tooltip title={`Copy yesterday's ${label.toLowerCase()} into this day`}>
            <Button
              size="small"
              icon={<CopyOutlined />}
              disabled={busy}
              aria-label={`Copy yesterday's ${label}`}
              onClick={() => onCopySlot(slot)}
            >
              Copy yesterday
            </Button>
          </Tooltip>
          <Button
            type="primary"
            size="small"
            icon={<PlusOutlined />}
            disabled={busy}
            aria-label={`Add to ${label}`}
            onClick={() => onAdd(slot)}
          >
            Add
          </Button>
        </Flex>
      }
    >
      {entries.length === 0 ? (
        <Typography.Text type="secondary" className="!text-sm">
          Nothing logged for {label.toLowerCase()} yet.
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
                    {entry.quantity} {entry.unit} ·{" "}
                    <strong className="font-bold text-[#0f172a]">
                      {Math.round(entry.calories)} kcal
                    </strong>{" "}
                    · P {entry.protein_g}g · C {entry.carbs_g}g · F {entry.fat_g}g
                  </Typography.Text>
                </div>
              </div>

              <Flex align="center" gap={4} className="shrink-0">
                <Button
                  size="small"
                  type="text"
                  disabled={busy}
                  icon={<EditOutlined />}
                  iconPlacement="end"
                  className="tabular-nums !font-medium !text-[#0f172a]"
                  aria-label={`Edit portion of ${entry.name}`}
                  onClick={() => onEditPortion(entry)}
                >
                  {entry.quantity} {entry.unit}
                </Button>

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
