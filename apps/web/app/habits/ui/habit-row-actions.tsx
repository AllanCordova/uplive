import { CalendarOutlined, DeleteOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Popconfirm } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import type { Habit } from "../domain/habit";

type HabitRowActionsProps = {
  habit: Habit;
  busy: boolean;
  onOpenStats: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
};

export function HabitRowActions({
  habit,
  busy,
  onOpenStats,
  onEdit,
  onDelete,
}: HabitRowActionsProps) {
  const mobileItems: ActionMenuItem[] = [
    {
      key: "stats",
      label: "View stats",
      icon: <CalendarOutlined />,
      disabled: busy,
      onClick: onOpenStats,
    },
    {
      key: "edit",
      label: "Edit habit",
      icon: <EditOutlined />,
      disabled: busy,
      onClick: onEdit,
    },
    {
      key: "delete",
      label: "Delete habit",
      icon: <DeleteOutlined />,
      danger: true,
      disabled: busy,
      confirm: {
        title: "Delete this habit?",
        okText: "Delete",
      },
      onClick: onDelete,
    },
  ];

  return (
    <>
      <div className="hidden h-7 items-center gap-0.5 sm:flex">
        <Button
          type="text"
          size="small"
          icon={<CalendarOutlined />}
          aria-label={`Stats for ${habit.title}`}
          disabled={busy}
          onClick={onOpenStats}
        />
        <Button
          type="text"
          size="small"
          icon={<EditOutlined />}
          aria-label={`Edit ${habit.title}`}
          disabled={busy}
          onClick={onEdit}
        />
        <Popconfirm
          title="Delete this habit?"
          okText="Delete"
          okButtonProps={{ danger: true }}
          onConfirm={() => void onDelete()}
        >
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Delete ${habit.title}`}
          />
        </Popconfirm>
      </div>
      <div className="flex h-7 items-center sm:hidden">
        <ActionMenu
          size="small"
          type="text"
          disabled={busy}
          ariaLabel={`Actions for ${habit.title}`}
          items={mobileItems}
        />
      </div>
    </>
  );
}
