import { EllipsisOutlined } from "@ant-design/icons";
import { App, Button, Dropdown, type MenuProps } from "antd";
import type { ReactNode } from "react";

export type ActionMenuItem = {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  onClick: () => void | Promise<void>;
  confirm?: {
    title: string;
    description?: string;
    okText?: string;
  };
};

type ActionMenuProps = {
  items: ActionMenuItem[];
  ariaLabel?: string;
  size?: "small" | "middle" | "large";
  type?: "default" | "text";
  className?: string;
  disabled?: boolean;
};

export function ActionMenu({
  items,
  ariaLabel = "More actions",
  size = "middle",
  type = "default",
  className,
  disabled = false,
}: ActionMenuProps) {
  const { modal } = App.useApp();

  function trigger(item: ActionMenuItem) {
    if (!item.confirm) {
      void item.onClick();
      return;
    }
    modal.confirm({
      title: item.confirm.title,
      content: item.confirm.description,
      okText: item.confirm.okText ?? "Confirm",
      okType: item.danger ? "danger" : "primary",
      cancelText: "Cancel",
      onOk: () => item.onClick(),
    });
  }

  const menuItems: MenuProps["items"] = items.map((item) => ({
    key: item.key,
    label: item.label,
    icon: item.icon,
    danger: item.danger,
    disabled: item.disabled,
    onClick: () => trigger(item),
  }));

  return (
    <Dropdown
      menu={{ items: menuItems }}
      trigger={["click"]}
      placement="bottomRight"
      disabled={disabled}
    >
      <Button
        type={type}
        size={size}
        icon={<EllipsisOutlined />}
        aria-label={ariaLabel}
        disabled={disabled}
        className={className}
      />
    </Dropdown>
  );
}
