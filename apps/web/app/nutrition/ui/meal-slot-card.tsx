import { BookOutlined, CopyOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Card, Flex, Tooltip, Typography } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import { MEAL_SLOT_LABELS, type MealEntry, type MealSlot } from "../domain/nutrition";
import { MealEntryRow } from "./meal-entry-row";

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

  const mobileItems: ActionMenuItem[] = [
    {
      key: "copy",
      label: "Copy yesterday",
      icon: <CopyOutlined />,
      disabled: busy,
      onClick: () => onCopySlot(slot),
    },
    ...(entries.length > 0
      ? [
          {
            key: "save-meal",
            label: "Save meal",
            icon: <BookOutlined />,
            disabled: busy,
            onClick: () => onSaveAsMeal(slot, entries),
          },
        ]
      : []),
  ];

  return (
    <Card
      className="shadow-sm"
      title={
        <div className="flex min-w-0 flex-col gap-0.5 py-1 sm:flex-row sm:items-baseline sm:gap-2.5 sm:py-0">
          <span className="truncate font-semibold">{label}</span>
          <Typography.Text
            type="secondary"
            className="whitespace-nowrap !text-xs !font-normal tabular-nums"
          >
            <strong className="font-bold text-[#0f172a]">{slotKcal} kcal</strong> · {slotProtein}g P
          </Typography.Text>
        </div>
      }
      extra={
        <div className="flex items-center gap-1.5">
          <div className="hidden items-center gap-1.5 sm:flex">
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
          </div>
          <div className="sm:hidden">
            <ActionMenu
              size="small"
              disabled={busy}
              ariaLabel={`More actions for ${label}`}
              items={mobileItems}
            />
          </div>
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
        </div>
      }
    >
      {entries.length === 0 ? (
        <Typography.Text type="secondary" className="!text-sm">
          Nothing logged for {label.toLowerCase()} yet.
        </Typography.Text>
      ) : (
        <Flex vertical gap={8}>
          {entries.map((entry) => (
            <MealEntryRow
              key={entry.id}
              entry={entry}
              busy={busy}
              onEditPortion={onEditPortion}
              onDelete={onDelete}
            />
          ))}
        </Flex>
      )}
    </Card>
  );
}
