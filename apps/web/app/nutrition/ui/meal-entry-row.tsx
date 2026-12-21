import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Flex, Popconfirm, Typography } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import type { MealEntry } from "../domain/nutrition";
import { FoodThumbnail } from "./food-thumbnail";

type MealEntryRowProps = {
  entry: MealEntry;
  busy: boolean;
  onEditPortion: (entry: MealEntry) => void;
  onDelete: (entryId: number) => Promise<void>;
};

export function MealEntryRow({ entry, busy, onEditPortion, onDelete }: MealEntryRowProps) {
  const mobileActions: ActionMenuItem[] = [
    {
      key: "edit",
      label: "Edit portion",
      icon: <EditOutlined />,
      disabled: busy,
      onClick: () => onEditPortion(entry),
    },
    {
      key: "delete",
      label: "Remove entry",
      icon: <DeleteOutlined />,
      danger: true,
      disabled: busy,
      confirm: {
        title: "Remove this entry?",
        okText: "Remove",
      },
      onClick: () => onDelete(entry.id),
    },
  ];

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-900/[0.05] bg-[#f8fafc] px-3 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        {entry.image_url ? <FoodThumbnail src={entry.image_url} alt={entry.name} size={40} /> : null}
        <div className="min-w-0 flex-1">
          <Typography.Text strong className="!block truncate !text-[#0f172a]">
            {entry.name}
          </Typography.Text>
          <Typography.Text type="secondary" className="!block truncate !text-xs tabular-nums">
            {entry.quantity} {entry.unit} ·{" "}
            <strong className="font-bold text-[#0f172a]">{Math.round(entry.calories)} kcal</strong> · P{" "}
            {entry.protein_g}g · C {entry.carbs_g}g · F {entry.fat_g}g
          </Typography.Text>
        </div>
      </div>

      <Flex align="center" gap={4} className="hidden shrink-0 sm:flex">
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

      <div className="flex shrink-0 items-center gap-1 sm:hidden">
        <Button
          size="small"
          type="text"
          disabled={busy}
          className="tabular-nums !px-1.5 !text-xs !font-medium !text-[#0f172a]"
          aria-label={`Change portion of ${entry.name}`}
          onClick={() => onEditPortion(entry)}
        >
          {entry.quantity} {entry.unit}
        </Button>
        <ActionMenu
          size="small"
          type="text"
          disabled={busy}
          ariaLabel={`Actions for ${entry.name}`}
          items={mobileActions}
        />
      </div>
    </div>
  );
}
