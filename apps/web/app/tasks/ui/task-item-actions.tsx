import { DeleteOutlined, EditOutlined, StarFilled, StarOutlined } from "@ant-design/icons";
import { Button, Popconfirm } from "antd";
import { ActionMenu, type ActionMenuItem } from "../../components/action-menu";
import type { Task } from "../domain/task";

type TaskItemActionsProps = {
  task: Task;
  busy: boolean;
  onToggleStar: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
};

export function TaskItemActions({
  task,
  busy,
  onToggleStar,
  onEdit,
  onDelete,
}: TaskItemActionsProps) {
  const mobileItems: ActionMenuItem[] = [
    {
      key: "star",
      label: task.starred ? "Unmark important" : "Mark important",
      icon: task.starred ? <StarFilled className="!text-[#fbbc04]" /> : <StarOutlined />,
      disabled: busy,
      onClick: onToggleStar,
    },
    {
      key: "edit",
      label: "Edit task",
      icon: <EditOutlined />,
      disabled: busy,
      onClick: onEdit,
    },
    {
      key: "delete",
      label: "Delete task",
      icon: <DeleteOutlined />,
      danger: true,
      disabled: busy,
      confirm: {
        title: "Delete this task?",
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
          aria-label={`${task.starred ? "Unmark" : "Mark"} important ${task.title}`}
          icon={task.starred ? <StarFilled className="!text-[#fbbc04]" /> : <StarOutlined />}
          disabled={busy}
          onClick={onToggleStar}
        />
        <Button
          type="text"
          size="small"
          aria-label={`Edit ${task.title}`}
          icon={<EditOutlined />}
          disabled={busy}
          onClick={onEdit}
        />
        <Popconfirm
          title="Delete this task?"
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true, loading: busy }}
          onConfirm={() => void onDelete()}
        >
          <Button type="text" size="small" danger aria-label={`Delete ${task.title}`} icon={<DeleteOutlined />} />
        </Popconfirm>
      </div>
      <div className="flex h-7 items-center gap-1 sm:hidden">
        {task.starred ? <StarFilled className="!text-xs !text-[#fbbc04]" aria-hidden /> : null}
        <ActionMenu
          size="small"
          type="text"
          disabled={busy}
          ariaLabel={`Actions for ${task.title}`}
          items={mobileItems}
        />
      </div>
    </>
  );
}
